import os
import time
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from extractor import extract_text, is_tesseract_available
from gemini_client import (
    build_fallback_feedback,
    check_gemini_health,
    generate_gemini_feedback,
    get_gemini_config,
)
from skills import score_match

load_dotenv()

app = FastAPI(
    title="AI Resume Analyzer FastAPI Service",
    description="PDF/DOCX extraction, OCR fallback, NLP skill matching, and Google Gemini AI resume feedback.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_BYTES = int(os.getenv("MAX_FILE_SIZE_MB", "10")) * 1024 * 1024
API_KEY = os.getenv("AI_SERVICE_API_KEY", "").strip()


def _verify_api_key(x_api_key: Optional[str]) -> None:
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid internal API key.")


@app.get("/health")
async def health():
    gemini = check_gemini_health()
    return {
        "status": "ok",
        "service": "resume-analyzer-ai",
        "ocr_available": is_tesseract_available(),
        "ai": gemini,
    }


@app.post("/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    use_ai: bool = Form(True),
    model: Optional[str] = Form(None),
    x_api_key: Optional[str] = Header(default=None),
):
    _verify_api_key(x_api_key)
    started = time.perf_counter()

    # Reload .env dynamically only on missing key? Standard load_dotenv happens at startup.
    jd_text = (job_description or "").strip()
    if len(jd_text) < 20:
        raise HTTPException(
            status_code=422,
            detail="Job description must be at least 20 characters long.",
        )

    content = await resume.read()
    if not content:
        raise HTTPException(status_code=422, detail="Uploaded resume file is empty.")
    if len(content) > MAX_FILE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {MAX_FILE_BYTES // (1024 * 1024)} MB.",
        )

    filename = resume.filename or "resume.pdf"
    try:
        extracted = extract_text(filename, content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to read resume file: {exc}")

    if len(extracted.text.strip()) < 30:
        raise HTTPException(
            status_code=422,
            detail=(
                "Could not extract enough readable text from the resume. "
                "Please upload a text-based PDF, DOCX, or TXT file."
            ),
        )

    analysis = score_match(extracted.text, jd_text)
    warnings = list(extracted.warnings)

    ai_used = False
    ai_model = (model or get_gemini_config()["model"]).strip()
    ai_error: Optional[str] = None

    if use_ai:
        try:
            feedback = await generate_gemini_feedback(
                resume_text=extracted.text,
                job_description=jd_text,
                analysis=analysis,
                model_override=ai_model,
            )
            ai_used = True
        except Exception as exc:
            ai_error = str(exc)
            warnings.append(
                f"Gemini feedback unavailable ({exc}). Showing deterministic ATS analysis instead."
            )
            feedback = build_fallback_feedback(analysis)
    else:
        feedback = build_fallback_feedback(analysis)

    # Merge any extra domain skills identified by Gemini (deduped case-insensitively)
    existing_matched = {s["name"].lower() for s in analysis["skills"]["matched"]}
    existing_missing = {s["name"].lower() for s in analysis["skills"]["missing"]}

    for extra in feedback.get("extra_matched_skills", []):
        if extra.lower() not in existing_matched and extra.lower() not in existing_missing:
            analysis["skills"]["matched"].append({"name": extra, "category": "AI Detected"})
            existing_matched.add(extra.lower())

    for extra in feedback.get("extra_missing_skills", []):
        if extra.lower() not in existing_missing and extra.lower() not in existing_matched:
            analysis["skills"]["missing"].append({"name": extra, "category": "AI Detected"})
            existing_missing.add(extra.lower())

    analysis["metrics"]["matched_skill_count"] = len(analysis["skills"]["matched"])
    analysis["metrics"]["missing_skill_count"] = len(analysis["skills"]["missing"])

    elapsed_ms = round((time.perf_counter() - started) * 1000)

    return {
        "score": analysis["score"],
        "match_label": analysis["match_label"],
        "score_breakdown": analysis["score_breakdown"],
        "skills": analysis["skills"],
        "missing_keywords": analysis["missing_keywords"],
        "experience": analysis["experience"],
        "education": analysis["education"],
        "contact": analysis["contact"],
        "sections": analysis["sections"],
        "metrics": analysis["metrics"],
        "feedback": {
            "summary": feedback.get("summary", ""),
            "strengths": feedback.get("strengths", []),
            "missing_skills_guidance": feedback.get("missing_skills_guidance", []),
            "improvements": feedback.get("improvements", []),
            "suggested_summary": feedback.get("suggested_summary", ""),
            "interview_questions": feedback.get("interview_questions", []),
            "ats_tips": feedback.get("ats_tips", []),
            "source": feedback.get("source", "heuristic_fallback"),
        },
        "extracted_text_preview": extracted.text[:1500],
        "meta": {
            "filename": filename,
            "file_size_bytes": len(content),
            "extraction_method": extracted.method,
            "page_count": extracted.page_count,
            "ocr_used": extracted.ocr_used,
            "ocr_available": extracted.ocr_available,
            "ai_provider": "gemini" if ai_used else None,
            "ai_used": ai_used,
            "ai_model": ai_model if ai_used else None,
            "ai_error": ai_error,
            "processing_ms": elapsed_ms,
            "warnings": warnings,
        },
    }
