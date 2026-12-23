import json
import os
import re
from typing import Any, Dict, List, Optional

import httpx


GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"


def get_gemini_config() -> Dict[str, Any]:
    return {
        "api_key": os.getenv("GEMINI_API_KEY", "").strip(),
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip(),
        "timeout": float(os.getenv("GEMINI_TIMEOUT", "60")),
    }


def check_gemini_health() -> Dict[str, Any]:
    cfg = get_gemini_config()
    configured = bool(cfg["api_key"])
    return {
        "provider": "gemini",
        "configured": configured,
        "reachable": configured,
        "configured_model": cfg["model"],
        "model_available": configured,
        "message": (
            f"Gemini API configured ({cfg['model']})."
            if configured
            else "GEMINI_API_KEY is missing in ai-service/.env — using ATS heuristic fallback."
        ),
    }


def _extract_json_block(raw: str) -> Dict[str, Any]:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            return json.loads(cleaned[start : end + 1])
        raise


def _normalize_list(value: Any, max_items: int = 8) -> List[str]:
    if not isinstance(value, list):
        return []
    out: List[str] = []
    for item in value:
        if isinstance(item, str) and item.strip():
            out.append(item.strip())
        elif isinstance(item, dict):
            text = item.get("text") or item.get("title") or item.get("recommendation") or item.get("skill")
            if text:
                out.append(str(text).strip())
    return out[:max_items]


def build_fallback_feedback(analysis: Dict[str, Any]) -> Dict[str, Any]:
    score = analysis["score"]
    matched = [s["name"] for s in analysis["skills"]["matched"]]
    missing = [s["name"] for s in analysis["skills"]["missing"]]
    sections = analysis["sections"]
    metrics = analysis["metrics"]

    strengths: List[str] = []
    if matched:
        strengths.append(f"Demonstrates relevant match in: {', '.join(matched[:6])}.")
    if metrics["quantified_achievements"] >= 2:
        strengths.append(f"Includes {metrics['quantified_achievements']} quantified impact statements.")
    if sections.get("experience") and sections.get("skills"):
        strengths.append("Core ATS sections (Experience and Skills) are clearly present.")
    if not strengths:
        strengths.append("Resume text was extracted cleanly for automated screening.")

    improvements: List[str] = []
    if missing:
        improvements.append(
            f"Build real project evidence or highlight hands-on experience covering missing skills: {', '.join(missing[:6])}."
        )
    if metrics["quantified_achievements"] < 3:
        improvements.append(
            "Quantify achievements with numbers, percentages, or scale (e.g., 'Reduced API latency by 35%')."
        )
    if not sections.get("summary"):
        improvements.append("Add a 2-3 line tailored professional summary at the top matching this role.")
    if not sections.get("projects"):
        improvements.append("Include a Projects section demonstrating hands-on use of target technologies.")
    if not analysis["contact"].get("linkedin") and not analysis["contact"].get("github"):
        improvements.append("Add LinkedIn and GitHub/portfolio links in the contact header.")

    ats_tips = [
        "Mirror exact skill terminology from the job description where genuinely accurate.",
        "Use a single-column layout with standard headings (Summary, Experience, Skills, Education).",
        "Avoid embedding key details inside images, tables, or graphics.",
    ]

    return {
        "summary": (
            f"Your resume scored {score}/100 ({analysis['match_label']}) against this job description. "
            f"It matched {len(matched)} required skill(s) with {len(missing)} key gap(s) identified."
        ),
        "strengths": strengths[:5],
        "missing_skills_guidance": [
            f"Highlight real experience or build a focused project using {s} to close this requirement gap."
            for s in missing[:5]
        ],
        "improvements": improvements[:6],
        "suggested_summary": "",
        "interview_questions": [
            f"Walk through a real project where you applied {matched[0]}." if matched else "Describe your most impactful recent technical project.",
            f"How would you quickly ramp up on {missing[0]} for this role?" if missing else "How do you prioritize technical debt versus feature delivery?",
        ],
        "ats_tips": ats_tips,
        "extra_matched_skills": [],
        "extra_missing_skills": [],
        "source": "heuristic_fallback",
    }


async def generate_gemini_feedback(
    resume_text: str,
    job_description: str,
    analysis: Dict[str, Any],
    model_override: Optional[str] = None,
) -> Dict[str, Any]:
    cfg = get_gemini_config()
    api_key = cfg["api_key"]
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set in ai-service/.env. Get a free key from Google AI Studio."
        )

    model = (model_override or cfg["model"]).strip()
    matched_names = [s["name"] for s in analysis["skills"]["matched"]]
    missing_names = [s["name"] for s in analysis["skills"]["missing"]]

    resume_excerpt = resume_text[:10000]
    jd_excerpt = job_description[:5000]

    system_instruction = (
        "You are an expert technical recruiter and ATS resume coach. "
        "Return ONLY valid JSON matching the requested schema. "
        "Be specific, honest, practical, and concise. "
        "Never invent skills or advise listing skills the candidate lacks; recommend projects or learning instead."
    )

    user_prompt = f"""Analyze this resume against the job description.

Deterministic ATS metrics already computed:
- Overall Score: {analysis['score']}/100 ({analysis['match_label']})
- Skill Match: {analysis['score_breakdown']['skills']}%
- Keyword Overlap: {analysis['score_breakdown']['keywords']}%
- Matched Skills: {', '.join(matched_names) if matched_names else 'None detected'}
- Missing Skills: {', '.join(missing_names) if missing_names else 'None detected'}

=== JOB DESCRIPTION ===
{jd_excerpt}

=== RESUME ===
{resume_excerpt}

Return strictly valid JSON with these exact keys:
{{
  "summary": "2-3 sentence honest assessment of fit",
  "strengths": ["3 to 5 specific strengths referencing actual resume content"],
  "missing_skills_guidance": ["3 to 5 prioritized notes on how to address the biggest missing skills or gaps"],
  "improvements": ["4 to 6 concrete, actionable resume improvements (bullet rewrites, quantification, ordering, missing context)"],
  "suggested_summary": "A ready-to-use 2-3 sentence tailored resume summary based only on the candidate's real background",
  "interview_questions": ["3 to 5 realistic interview questions based on the role and resume gaps"],
  "ats_tips": ["2 to 4 concise ATS optimization tips"],
  "extra_matched_skills": ["up to 6 domain/role skills present in BOTH resume and JD not listed above"],
  "extra_missing_skills": ["up to 6 domain/role skills explicitly required in JD that are absent from resume"]
}}"""

    url = f"{GEMINI_API_BASE}/models/{model}:generateContent"
    payload = {
        "system_instruction": {
            "parts": [{"text": system_instruction}],
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": user_prompt}],
            }
        ],
        "generationConfig": {
            "temperature": 0.25,
            "maxOutputTokens": 1400,
            "responseMimeType": "application/json",
        },
    }

    async with httpx.AsyncClient(timeout=cfg["timeout"]) as client:
        resp = await client.post(url, params={"key": api_key}, json=payload)
        if resp.status_code >= 400:
            try:
                err_msg = resp.json().get("error", {}).get("message", resp.text)
            except Exception:
                err_msg = resp.text
            raise RuntimeError(f"Gemini API error ({resp.status_code}): {err_msg}")
        data = resp.json()

    candidates = data.get("candidates", [])
    if not candidates:
        raise RuntimeError("Gemini API returned no candidates.")

    parts = candidates[0].get("content", {}).get("parts", [])
    content = "".join(p.get("text", "") for p in parts if isinstance(p, dict))
    if not content.strip():
        raise RuntimeError("Gemini API returned empty content.")

    parsed = _extract_json_block(content)

    return {
        "summary": str(parsed.get("summary", "")).strip(),
        "strengths": _normalize_list(parsed.get("strengths"), 6),
        "missing_skills_guidance": _normalize_list(parsed.get("missing_skills_guidance"), 6),
        "improvements": _normalize_list(parsed.get("improvements"), 7),
        "suggested_summary": str(parsed.get("suggested_summary", "")).strip(),
        "interview_questions": _normalize_list(parsed.get("interview_questions"), 5),
        "ats_tips": _normalize_list(parsed.get("ats_tips"), 5),
        "extra_matched_skills": _normalize_list(parsed.get("extra_matched_skills"), 6),
        "extra_missing_skills": _normalize_list(parsed.get("extra_missing_skills"), 6),
        "source": "gemini",
        "model": model,
    }
