import asyncio
import json
import math
import os
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx


GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"
DEFAULT_EMBED_MODEL = "gemini-embedding-001"
FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3.5-flash"]


def get_gemini_config() -> Dict[str, Any]:
    return {
        "api_key": os.getenv("GEMINI_API_KEY", "").strip(),
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip(),
        "embed_model": os.getenv("GEMINI_EMBED_MODEL", DEFAULT_EMBED_MODEL).strip(),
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
        "embedding_model": cfg["embed_model"],
        "semantic_search": configured,
        "model_available": configured,
        "message": (
            f"Gemini API configured ({cfg['model']} + {cfg['embed_model']} semantic search)."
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


def _normalize_list(value: Any, max_items: int = 12) -> List[str]:
    if not isinstance(value, list):
        return []
    out: List[str] = []
    for item in value:
        if isinstance(item, str) and item.strip():
            out.append(item.strip())
        elif isinstance(item, dict):
            text = item.get("name") or item.get("text") or item.get("title") or item.get("skill")
            if text:
                out.append(str(text).strip())
    return out[:max_items]


def _normalize_skill_items(value: Any, default_category: str = "AI Matched", max_items: int = 18) -> List[Dict[str, str]]:
    if not isinstance(value, list):
        return []
    seen = set()
    out: List[Dict[str, str]] = []
    for item in value:
        name = ""
        cat = default_category
        if isinstance(item, str):
            name = item.strip()
        elif isinstance(item, dict):
            name = str(item.get("name") or item.get("skill") or "").strip()
            cat = str(item.get("category") or default_category).strip() or default_category
        if name and name.lower() not in seen:
            seen.add(name.lower())
            out.append({"name": name, "category": cat})
        if len(out) >= max_items:
            break
    return out


def _cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if not norm_a or not norm_b:
        return 0.0
    return dot / (norm_a * norm_b)


def _calibrate_embedding_score(raw_cos: float) -> int:
    """
    Calibrate Gemini SEMANTIC_SIMILARITY cosine score into an intuitive 0-100 scale.
    Empirical bands for gemini-embedding-001 on resume vs JD pairs:
      <= 0.70 -> unrelated cross-industry (e.g. Accountant vs Nurse ~0.72 -> ~11%)
      0.78    -> moderately related (~44%)
      0.83    -> strong role synonym (e.g. Laravel vs Backend ~0.83 -> ~72%)
      0.86+   -> near-exact industry match (e.g. Accountant vs Accountant ~0.85 -> ~83%)
    """
    scaled = ((raw_cos - 0.70) / 0.18) * 100.0
    return max(0, min(100, round(scaled)))


async def compute_semantic_similarity(
    resume_text: str,
    job_description: str,
) -> Tuple[Optional[int], Optional[float], Optional[str]]:
    """
    Computes true vector semantic similarity using Gemini Embeddings API in a single batch call.
    Returns (calibrated_score_0_100, raw_cosine, model_used).
    """
    cfg = get_gemini_config()
    api_key = cfg["api_key"]
    if not api_key:
        return None, None, None

    embed_model = cfg["embed_model"]
    url = f"{GEMINI_API_BASE}/models/{embed_model}:batchEmbedContents"
    payload = {
        "requests": [
            {
                "model": f"models/{embed_model}",
                "taskType": "SEMANTIC_SIMILARITY",
                "content": {"parts": [{"text": resume_text[:7000]}]},
            },
            {
                "model": f"models/{embed_model}",
                "taskType": "SEMANTIC_SIMILARITY",
                "content": {"parts": [{"text": job_description[:4000]}]},
            },
        ]
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(url, params={"key": api_key}, json=payload)
        if resp.status_code >= 400:
            return None, None, None
        data = resp.json()

    embeddings = data.get("embeddings", [])
    if len(embeddings) != 2:
        return None, None, None

    vec_r = embeddings[0].get("values", [])
    vec_j = embeddings[1].get("values", [])
    raw_cos = _cosine_similarity(vec_r, vec_j)
    return _calibrate_embedding_score(raw_cos), round(raw_cos, 4), embed_model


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
            "Quantify achievements with numbers, percentages, or scale (e.g., 'Reduced processing time by 35%')."
        )
    if not sections.get("summary"):
        improvements.append("Add a 2-3 line tailored professional summary at the top matching this role.")
    if not sections.get("projects"):
        improvements.append("Include a Projects or Key Achievements section showing hands-on impact.")
    if not analysis["contact"].get("linkedin") and not analysis["contact"].get("github"):
        improvements.append("Add LinkedIn or portfolio links in the contact header.")

    ats_tips = [
        "Mirror exact skill terminology from the job description where genuinely accurate.",
        "Use a single-column layout with standard headings (Summary, Experience, Skills, Education).",
        "Avoid embedding key details inside images, tables, or graphics.",
    ]

    return {
        "detected_industry": "General",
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
            f"Walk through a real example where you applied {matched[0]}." if matched else "Describe your most impactful recent achievement.",
            f"How would you quickly ramp up on {missing[0]} for this role?" if missing else "How do you prioritize competing deadlines and quality?",
        ],
        "ats_tips": ats_tips,
        "matched_skills": [],
        "missing_skills": [],
        "source": "heuristic_fallback",
    }


async def generate_gemini_feedback(
    resume_text: str,
    job_description: str,
    analysis: Dict[str, Any],
    semantic_score: Optional[int] = None,
    model_override: Optional[str] = None,
) -> Dict[str, Any]:
    cfg = get_gemini_config()
    api_key = cfg["api_key"]
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set in ai-service/.env. Get a free key from Google AI Studio."
        )

    primary = (model_override or cfg["model"]).strip()
    # Build ordered fallback chain to survive 503 high-demand / 429 rate limits automatically
    model_chain: List[str] = [primary]
    for fb in FALLBACK_MODELS:
        if fb not in model_chain:
            model_chain.append(fb)

    resume_excerpt = resume_text[:10000]
    jd_excerpt = job_description[:5000]

    system_instruction = (
        "You are an expert cross-industry recruiter and semantic ATS resume coach. "
        "You analyze resumes for ANY profession (IT, Finance, Healthcare, HR, Marketing, Sales, "
        "Engineering, Legal, Operations, Design, Education, etc.). "
        "Recognize SEMANTIC EQUIVALENTS when matching skills — e.g., 'Laravel' satisfies 'Backend Web Development', "
        "'Lead Generation' aligns with 'Customer Acquisition', 'Financial Statements' aligns with 'GAAP Reporting'. "
        "However, do NOT match completely unrelated careers (e.g., Accountant vs Registered Nurse). "
        "Never invent skills the candidate lacks or advise lying on a resume. "
        "Return ONLY valid JSON matching the exact schema requested."
    )

    sem_line = (
        f"- Semantic Vector Similarity Score (Gemini Embeddings): {semantic_score}/100"
        if semantic_score is not None
        else f"- Lexical Keyword Overlap: {analysis['score_breakdown']['keywords']}/100"
    )

    user_prompt = f"""Analyze this resume against the job description for ANY industry using semantic skill matching.

Pre-computed signals:
{sem_line}
- Resume Experience Estimate: {analysis['experience']['resume_years']} years
- JD Required Experience: {analysis['experience']['jd_required_years']} years
- Format & ATS Structure Score: {analysis['score_breakdown']['format']}/100

=== JOB DESCRIPTION ===
{jd_excerpt}

=== RESUME ===
{resume_excerpt}

Return strictly valid JSON with these exact keys:
{{
  "detected_industry": "Short industry name, e.g. Software Engineering, Finance & Accounting, Healthcare, Digital Marketing, Sales, Mechanical Engineering",
  "matched_skills": [
    {{"name": "Skill or competency matched (note semantic equivalent briefly if helpful, e.g. 'Laravel (Backend Dev)')", "category": "Short category"}}
  ],
  "missing_skills": [
    {{"name": "Required JD skill/qualification truly missing from resume", "category": "Short category"}}
  ],
  "summary": "2-3 sentence honest assessment of fit, recognizing semantic equivalents",
  "strengths": ["3 to 5 specific strengths referencing actual resume content"],
  "missing_skills_guidance": ["3 to 5 prioritized notes on closing the biggest gaps"],
  "improvements": ["4 to 6 concrete, actionable resume improvements"],
  "suggested_summary": "Ready-to-use 2-3 sentence tailored professional summary grounded ONLY in the candidate's real background",
  "interview_questions": ["3 to 5 realistic interview questions tailored to the role and gaps"],
  "ats_tips": ["2 to 4 concise ATS optimization tips"]
}}"""

    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 1800,
            "responseMimeType": "application/json",
        },
    }

    last_error = "Unknown Gemini API error"
    used_model = primary
    data: Optional[Dict[str, Any]] = None

    async with httpx.AsyncClient(timeout=cfg["timeout"]) as client:
        for idx, candidate_model in enumerate(model_chain):
            url = f"{GEMINI_API_BASE}/models/{candidate_model}:generateContent"
            attempts = 2 if idx == 0 else 1
            for attempt in range(attempts):
                resp = await client.post(url, params={"key": api_key}, json=payload)
                if resp.status_code < 400:
                    data = resp.json()
                    used_model = candidate_model
                    break
                try:
                    err_msg = resp.json().get("error", {}).get("message", resp.text)
                except Exception:
                    err_msg = resp.text
                last_error = f"Gemini API error ({resp.status_code}) on {candidate_model}: {err_msg}"
                if resp.status_code in (404, 429, 500, 502, 503, 504):
                    if resp.status_code == 404:
                        break  # Model retired/unavailable — jump straight to next fallback model
                    await asyncio.sleep(0.8)
                    continue
                # Non-retryable auth error (401/403) — stop immediately
                raise RuntimeError(last_error)
            if data is not None:
                break

    if data is None:
        raise RuntimeError(last_error)

    candidates = data.get("candidates", [])
    if not candidates:
        raise RuntimeError("Gemini API returned no candidates.")

    parts = candidates[0].get("content", {}).get("parts", [])
    content = "".join(p.get("text", "") for p in parts if isinstance(p, dict))
    if not content.strip():
        raise RuntimeError("Gemini API returned empty content.")

    parsed = _extract_json_block(content)

    return {
        "detected_industry": str(parsed.get("detected_industry") or "General").strip()[:80],
        "matched_skills": _normalize_skill_items(parsed.get("matched_skills"), "Matched", 18),
        "missing_skills": _normalize_skill_items(parsed.get("missing_skills"), "Required", 18),
        "summary": str(parsed.get("summary", "")).strip(),
        "strengths": _normalize_list(parsed.get("strengths"), 6),
        "missing_skills_guidance": _normalize_list(parsed.get("missing_skills_guidance"), 6),
        "improvements": _normalize_list(parsed.get("improvements"), 7),
        "suggested_summary": str(parsed.get("suggested_summary", "")).strip(),
        "interview_questions": _normalize_list(parsed.get("interview_questions"), 5),
        "ats_tips": _normalize_list(parsed.get("ats_tips"), 5),
        "source": "gemini",
        "model": used_model,
    }
