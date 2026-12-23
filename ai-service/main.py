import asyncio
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
    compute_semantic_similarity,
    generate_gemini_feedback,
    get_gemini_config,
)
from skills import score_match

load_dotenv()

app = FastAPI(
    title="AI Resume Analyzer FastAPI Service",
    description="PDF/DOCX extraction, OCR fallback, semantic vector embeddings, any-field dynamic skill matching, and Google Gemini AI coaching.",
    version="3.0.0",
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


def _label_for_score(score: int) -> str:
    if score >= 80:
        return "Strong Match"
    if score >= 65:
        return "Good Match"
    if score >= 45:
        return "Moderate Match"
    return "Low Match"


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

    # 1. Instant deterministic baseline (also used as fallback for AI-off or outages)
    analysis = score_match(extracted.text, jd_text)
    warnings = list(extracted.warnings)

    ai_used = False
    ai_model: Optional[str] = (model or get_gemini_config()["model"]).strip()
    ai_error: Optional[str] = None
    semantic_used = False
    semantic_raw_cosine: Optional[float] = None
    embedding_model: Optional[str] = None
    detected_industry: Optional[str] = None
    scoring_mode = "deterministic"

    if use_ai:
        # 2. Compute true vector semantic similarity + run Gemini any-field analysis concurrently
        sem_task = asyncio.create_task(
            compute_semantic_similarity(extracted.text, jd_text)
        )
        sem_score: Optional[int] = None
        try:
            sem_score, semantic_raw_cosine, embedding_model = await sem_task
            if sem_score is not None:
                semantic_used = True
                analysis["score_breakdown"]["keywords"] = sem_score
        except Exception as exc:
            warnings.append(f"Semantic embeddings skipped ({exc}).")

        try:
            feedback = await generate_gemini_feedback(
                resume_text=extracted.text,
                job_description=jd_text,
                analysis=analysis,
                semantic_score=sem_score,
                model_override=ai_model,
            )
            ai_used = True
            ai_model = feedback.get("model", ai_model)
            detected_industry = feedback.get("detected_industry")
        except Exception as exc:
            ai_error = str(exc)
            warnings.append(
                f"Gemini feedback unavailable ({exc}). Showing deterministic ATS analysis instead."
            )
            feedback = build_fallback_feedback(analysis)
    else:
        feedback = build_fallback_feedback(analysis)

    # 3. Any-field dynamic skill matching & semantic re-scoring
    if ai_used:
        ai_matched = feedback.get("matched_skills", [])
        ai_missing = feedback.get("missing_skills", [])

        # Replace static IT-only lists with Gemini's industry-agnostic semantic skills when provided
        if ai_matched or ai_missing:
            analysis["skills"]["matched"] = ai_matched
            analysis["skills"]["missing"] = ai_missing
            total_ai = len(ai_matched) + len(ai_missing)
            if total_ai > 0:
                analysis["score_breakdown"]["skills"] = round((len(ai_matched) / total_ai) * 100)
            scoring_mode = "semantic_ai" if semantic_used else "ai_dynamic"
    elif semantic_used:
        scoring_mode = "semantic_embeddings"

    # Recalculate overall weighted ATS score from updated sub-scores
    b = analysis["score_breakdown"]
    if semantic_used:
        overall = round(
            b["skills"] * 0.50
            + b["keywords"] * 0.25
            + b["experience"] * 0.15
            + b["format"] * 0.10
        )
    else:
        overall = round(
            b["skills"] * 0.55
            + b["keywords"] * 0.20
            + b["experience"] * 0.15
            + b["format"] * 0.10
        )
    analysis["score"] = max(0, min(100, overall))
    analysis["match_label"] = _label_for_score(analysis["score"])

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
            "scoring_mode": scoring_mode,
            "detected_industry": detected_industry,
            "semantic_used": semantic_used,
            "semantic_cosine": semantic_raw_cosine,
            "embedding_model": embedding_model if semantic_used else None,
            "ai_provider": "gemini" if ai_used else None,
            "ai_used": ai_used,
            "ai_model": ai_model if ai_used else None,
            "ai_error": ai_error,
            "processing_ms": elapsed_ms,
            "warnings": warnings,
        },
    }
