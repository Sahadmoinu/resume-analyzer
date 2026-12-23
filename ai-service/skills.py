import math
import re
from collections import Counter
from typing import Any, Dict, List, Set, Tuple

# Canonical skill name -> list of lowercase aliases / variations
SKILL_TAXONOMY: Dict[str, Dict[str, Any]] = {
    # Languages
    "Python": {"category": "Languages", "aliases": ["python", "python3"]},
    "JavaScript": {"category": "Languages", "aliases": ["javascript", "js", "ecmascript", "es6"]},
    "TypeScript": {"category": "Languages", "aliases": ["typescript", "ts"]},
    "PHP": {"category": "Languages", "aliases": ["php", "php8"]},
    "Java": {"category": "Languages", "aliases": ["java"]},
    "C#": {"category": "Languages", "aliases": ["c#", "csharp", "c sharp"]},
    "C++": {"category": "Languages", "aliases": ["c++", "cpp"]},
    "C": {"category": "Languages", "aliases": ["c language", "ansi c"]},
    "Go": {"category": "Languages", "aliases": ["golang", "go language"]},
    "Rust": {"category": "Languages", "aliases": ["rust", "rustlang"]},
    "Ruby": {"category": "Languages", "aliases": ["ruby"]},
    "Kotlin": {"category": "Languages", "aliases": ["kotlin"]},
    "Swift": {"category": "Languages", "aliases": ["swift"]},
    "SQL": {"category": "Languages", "aliases": ["sql"]},
    "Bash": {"category": "Languages", "aliases": ["bash", "shell scripting", "shell script"]},
    "HTML": {"category": "Languages", "aliases": ["html", "html5"]},
    "CSS": {"category": "Languages", "aliases": ["css", "css3"]},
    "R": {"category": "Languages", "aliases": ["r language", "r programming", "rstudio"]},
    "Dart": {"category": "Languages", "aliases": ["dart"]},
    "Scala": {"category": "Languages", "aliases": ["scala"]},

    # Frontend
    "React": {"category": "Frontend", "aliases": ["react", "reactjs", "react.js"]},
    "Next.js": {"category": "Frontend", "aliases": ["next.js", "nextjs"]},
    "Vue.js": {"category": "Frontend", "aliases": ["vue", "vuejs", "vue.js"]},
    "Nuxt.js": {"category": "Frontend", "aliases": ["nuxt", "nuxt.js", "nuxtjs"]},
    "Angular": {"category": "Frontend", "aliases": ["angular", "angularjs"]},
    "Svelte": {"category": "Frontend", "aliases": ["svelte", "sveltekit"]},
    "Tailwind CSS": {"category": "Frontend", "aliases": ["tailwind", "tailwindcss", "tailwind css"]},
    "Bootstrap": {"category": "Frontend", "aliases": ["bootstrap"]},
    "Redux": {"category": "Frontend", "aliases": ["redux", "redux toolkit"]},
    "Vite": {"category": "Frontend", "aliases": ["vite"]},
    "Webpack": {"category": "Frontend", "aliases": ["webpack"]},
    "jQuery": {"category": "Frontend", "aliases": ["jquery"]},
    "Blade": {"category": "Frontend", "aliases": ["blade", "laravel blade"]},
    "Sass": {"category": "Frontend", "aliases": ["sass", "scss"]},

    # Backend & Frameworks
    "Laravel": {"category": "Backend", "aliases": ["laravel"]},
    "FastAPI": {"category": "Backend", "aliases": ["fastapi", "fast api"]},
    "Django": {"category": "Backend", "aliases": ["django"]},
    "Flask": {"category": "Backend", "aliases": ["flask"]},
    "Node.js": {"category": "Backend", "aliases": ["node.js", "nodejs", "node js"]},
    "Express.js": {"category": "Backend", "aliases": ["express", "express.js", "expressjs"]},
    "NestJS": {"category": "Backend", "aliases": ["nestjs", "nest.js"]},
    "Spring Boot": {"category": "Backend", "aliases": ["spring boot", "springboot", "spring framework"]},
    "ASP.NET": {"category": "Backend", "aliases": ["asp.net", "dotnet", ".net", ".net core"]},
    "Ruby on Rails": {"category": "Backend", "aliases": ["ruby on rails", "rails"]},
    "Symfony": {"category": "Backend", "aliases": ["symfony"]},
    "CodeIgniter": {"category": "Backend", "aliases": ["codeigniter"]},
    "REST API": {"category": "Backend", "aliases": ["rest api", "restful", "rest apis", "restful api"]},
    "GraphQL": {"category": "Backend", "aliases": ["graphql"]},
    "gRPC": {"category": "Backend", "aliases": ["grpc"]},
    "WebSockets": {"category": "Backend", "aliases": ["websocket", "websockets", "socket.io"]},
    "Microservices": {"category": "Backend", "aliases": ["microservices", "microservice"]},
    "OAuth 2.0": {"category": "Backend", "aliases": ["oauth", "oauth2", "oauth 2.0"]},
    "JWT": {"category": "Backend", "aliases": ["jwt", "json web token"]},
    "RabbitMQ": {"category": "Backend", "aliases": ["rabbitmq"]},
    "Kafka": {"category": "Backend", "aliases": ["kafka", "apache kafka"]},
    "Celery": {"category": "Backend", "aliases": ["celery"]},

    # Databases
    "MySQL": {"category": "Databases", "aliases": ["mysql"]},
    "PostgreSQL": {"category": "Databases", "aliases": ["postgresql", "postgres"]},
    "SQLite": {"category": "Databases", "aliases": ["sqlite"]},
    "MongoDB": {"category": "Databases", "aliases": ["mongodb", "mongo"]},
    "Redis": {"category": "Databases", "aliases": ["redis"]},
    "Elasticsearch": {"category": "Databases", "aliases": ["elasticsearch", "elastic search"]},
    "SQL Server": {"category": "Databases", "aliases": ["sql server", "mssql", "ms sql"]},
    "Oracle DB": {"category": "Databases", "aliases": ["oracle db", "oracle sql", "pl/sql"]},
    "DynamoDB": {"category": "Databases", "aliases": ["dynamodb"]},
    "Firebase": {"category": "Databases", "aliases": ["firebase", "firestore"]},
    "Supabase": {"category": "Databases", "aliases": ["supabase"]},
    "Prisma": {"category": "Databases", "aliases": ["prisma"]},
    "SQLAlchemy": {"category": "Databases", "aliases": ["sqlalchemy"]},
    "Eloquent ORM": {"category": "Databases", "aliases": ["eloquent", "eloquent orm"]},

    # Cloud & DevOps
    "AWS": {"category": "Cloud & DevOps", "aliases": ["aws", "amazon web services", "ec2", "s3", "lambda"]},
    "Azure": {"category": "Cloud & DevOps", "aliases": ["azure", "microsoft azure"]},
    "GCP": {"category": "Cloud & DevOps", "aliases": ["gcp", "google cloud", "google cloud platform"]},
    "Docker": {"category": "Cloud & DevOps", "aliases": ["docker", "dockerfile", "docker compose"]},
    "Kubernetes": {"category": "Cloud & DevOps", "aliases": ["kubernetes", "k8s"]},
    "Terraform": {"category": "Cloud & DevOps", "aliases": ["terraform"]},
    "Ansible": {"category": "Cloud & DevOps", "aliases": ["ansible"]},
    "Jenkins": {"category": "Cloud & DevOps", "aliases": ["jenkins"]},
    "GitHub Actions": {"category": "Cloud & DevOps", "aliases": ["github actions"]},
    "GitLab CI": {"category": "Cloud & DevOps", "aliases": ["gitlab ci", "gitlab ci/cd"]},
    "CI/CD": {"category": "Cloud & DevOps", "aliases": ["ci/cd", "cicd", "continuous integration", "continuous deployment"]},
    "Nginx": {"category": "Cloud & DevOps", "aliases": ["nginx"]},
    "Apache": {"category": "Cloud & DevOps", "aliases": ["apache", "apache http"]},
    "Linux": {"category": "Cloud & DevOps", "aliases": ["linux", "ubuntu", "debian", "centos"]},
    "Git": {"category": "Cloud & DevOps", "aliases": ["git", "github", "gitlab", "bitbucket"]},
    "Prometheus": {"category": "Cloud & DevOps", "aliases": ["prometheus"]},
    "Grafana": {"category": "Cloud & DevOps", "aliases": ["grafana"]},
    "Vercel": {"category": "Cloud & DevOps", "aliases": ["vercel"]},

    # AI / ML / Data
    "Machine Learning": {"category": "AI & Data", "aliases": ["machine learning", "ml"]},
    "Deep Learning": {"category": "AI & Data", "aliases": ["deep learning"]},
    "NLP": {"category": "AI & Data", "aliases": ["nlp", "natural language processing"]},
    "LLM": {"category": "AI & Data", "aliases": ["llm", "llms", "large language model", "large language models"]},
    "RAG": {"category": "AI & Data", "aliases": ["rag", "retrieval augmented generation"]},
    "OpenAI API": {"category": "AI & Data", "aliases": ["openai", "openai api", "gpt-4", "chatgpt api"]},
    "Ollama": {"category": "AI & Data", "aliases": ["ollama"]},
    "LangChain": {"category": "AI & Data", "aliases": ["langchain"]},
    "PyTorch": {"category": "AI & Data", "aliases": ["pytorch"]},
    "TensorFlow": {"category": "AI & Data", "aliases": ["tensorflow"]},
    "Scikit-learn": {"category": "AI & Data", "aliases": ["scikit-learn", "sklearn"]},
    "Pandas": {"category": "AI & Data", "aliases": ["pandas"]},
    "NumPy": {"category": "AI & Data", "aliases": ["numpy"]},
    "OCR": {"category": "AI & Data", "aliases": ["ocr", "tesseract", "optical character recognition"]},
    "Computer Vision": {"category": "AI & Data", "aliases": ["computer vision", "opencv"]},
    "Power BI": {"category": "AI & Data", "aliases": ["power bi", "powerbi"]},
    "Tableau": {"category": "AI & Data", "aliases": ["tableau"]},
    "Apache Spark": {"category": "AI & Data", "aliases": ["spark", "pyspark", "apache spark"]},
    "Airflow": {"category": "AI & Data", "aliases": ["airflow", "apache airflow"]},
    "Excel": {"category": "AI & Data", "aliases": ["excel", "microsoft excel"]},

    # Mobile
    "React Native": {"category": "Mobile", "aliases": ["react native"]},
    "Flutter": {"category": "Mobile", "aliases": ["flutter"]},
    "Android": {"category": "Mobile", "aliases": ["android"]},
    "iOS": {"category": "Mobile", "aliases": ["ios"]},

    # Testing & Security
    "PHPUnit": {"category": "Testing & Security", "aliases": ["phpunit"]},
    "Pest": {"category": "Testing & Security", "aliases": ["pestphp"]},
    "Pytest": {"category": "Testing & Security", "aliases": ["pytest"]},
    "Jest": {"category": "Testing & Security", "aliases": ["jest"]},
    "Cypress": {"category": "Testing & Security", "aliases": ["cypress"]},
    "Playwright": {"category": "Testing & Security", "aliases": ["playwright"]},
    "Selenium": {"category": "Testing & Security", "aliases": ["selenium"]},
    "Unit Testing": {"category": "Testing & Security", "aliases": ["unit testing", "unit tests", "tdd"]},
    "Cybersecurity": {"category": "Testing & Security", "aliases": ["cybersecurity", "owasp", "penetration testing", "security"]},

    # Tools & Process
    "Agile": {"category": "Tools & Soft Skills", "aliases": ["agile", "scrum", "kanban"]},
    "Jira": {"category": "Tools & Soft Skills", "aliases": ["jira"]},
    "Figma": {"category": "Tools & Soft Skills", "aliases": ["figma"]},
    "Postman": {"category": "Tools & Soft Skills", "aliases": ["postman"]},
    "Swagger / OpenAPI": {"category": "Tools & Soft Skills", "aliases": ["swagger", "openapi"]},
    "System Design": {"category": "Tools & Soft Skills", "aliases": ["system design", "software architecture"]},
    "Problem Solving": {"category": "Tools & Soft Skills", "aliases": ["problem solving", "problem-solving"]},
    "Communication": {"category": "Tools & Soft Skills", "aliases": ["communication"]},
    "Leadership": {"category": "Tools & Soft Skills", "aliases": ["leadership", "mentoring", "team lead"]},
    "Project Management": {"category": "Tools & Soft Skills", "aliases": ["project management"]},
    "Collaboration": {"category": "Tools & Soft Skills", "aliases": ["collaboration", "cross-functional"]},
    "UI/UX": {"category": "Tools & Soft Skills", "aliases": ["ui/ux", "ux design", "ui design", "user experience"]},
    "SEO": {"category": "Tools & Soft Skills", "aliases": ["seo", "search engine optimization"]},
}

STOPWORDS: Set[str] = {
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "from", "has", "have",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were", "will",
    "with", "you", "your", "our", "we", "they", "their", "this", "these", "those", "not",
    "can", "could", "should", "would", "may", "might", "must", "shall", "into", "about",
    "over", "under", "than", "then", "also", "such", "all", "any", "both", "each", "few",
    "more", "most", "other", "some", "no", "nor", "only", "own", "same", "so", "too",
    "very", "just", "now", "well", "who", "whom", "which", "what", "when", "where", "why",
    "how", "work", "working", "role", "job", "team", "company", "experience", "years",
    "year", "strong", "good", "great", "ability", "skills", "skill", "required", "preferred",
    "plus", "responsibilities", "requirements", "qualifications", "looking", "seeking",
    "candidate", "ideal", "join", "help", "build", "using", "across", "including", "within",
    "minimum", "knowledge", "understanding", "hands", "excellent", "proven", "etc",
}


def _build_alias_pattern(alias: str) -> re.Pattern:
    escaped = re.escape(alias)
    # Match safely around non-alphanumeric chars like C++, C#, .NET, CI/CD
    return re.compile(rf"(?<![A-Za-z0-9_]){escaped}(?![A-Za-z0-9_])", re.IGNORECASE)


COMPILED_SKILLS: List[Tuple[str, str, List[re.Pattern]]] = [
    (name, meta["category"], [_build_alias_pattern(a) for a in meta["aliases"]])
    for name, meta in SKILL_TAXONOMY.items()
]


def extract_skills(text: str) -> List[Dict[str, str]]:
    found: List[Dict[str, str]] = []
    if not text:
        return found
    for name, category, patterns in COMPILED_SKILLS:
        if any(pat.search(text) for pat in patterns):
            found.append({"name": name, "category": category})
    return found


def extract_experience_years(text: str) -> float | None:
    if not text:
        return None
    matches = re.findall(r"(\d{1,2}(?:\.\d)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience|exp|in)?", text, re.IGNORECASE)
    nums = [float(m) for m in matches if 0 < float(m) <= 45]
    if nums:
        return max(nums)

    # Fallback: estimate span from date ranges like 2020 - 2024 or 2021 - Present
    years_found = [int(y) for y in re.findall(r"\b(19\d{2}|20\d{2})\b", text)]
    current_year = 2026
    valid = [y for y in years_found if 1985 <= y <= current_year]
    if len(valid) >= 2:
        has_present = bool(re.search(r"\b(?:present|current|now)\b", text, re.IGNORECASE))
        end_year = current_year if has_present else max(valid)
        span = end_year - min(valid)
        if 0 < span <= 40:
            return float(span)
    return None


def extract_contact_info(text: str) -> Dict[str, Any]:
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    phone_match = re.search(r"(?:\+?\d{1,3}[\s.-]?)?\(?\d{3,5}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}", text)
    linkedin_match = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[\w-]+", text, re.IGNORECASE)
    github_match = re.search(r"(?:https?://)?(?:www\.)?github\.com/[\w-]+", text, re.IGNORECASE)
    return {
        "email": email_match.group(0) if email_match else None,
        "phone": phone_match.group(0).strip() if phone_match else None,
        "linkedin": linkedin_match.group(0) if linkedin_match else None,
        "github": github_match.group(0) if github_match else None,
    }


def detect_sections(text: str) -> Dict[str, bool]:
    lower = text.lower()
    return {
        "summary": bool(re.search(r"\b(summary|objective|profile|about me)\b", lower)),
        "experience": bool(re.search(r"\b(experience|employment|work history|career)\b", lower)),
        "education": bool(re.search(r"\b(education|academic|university|degree|b\.?tech|b\.?sc|m\.?sc|bachelor|master)\b", lower)),
        "skills": bool(re.search(r"\b(skills|technologies|tech stack|competencies|tools)\b", lower)),
        "projects": bool(re.search(r"\b(projects|portfolio|key projects)\b", lower)),
        "certifications": bool(re.search(r"\b(certifications?|licenses?|awards?|achievements?)\b", lower)),
    }


def extract_education(text: str) -> List[str]:
    degree_patterns = [
        r"(?:B\.?\s?Tech|B\.?\s?E\.?|B\.?\s?Sc|B\.?\s?A\.?|B\.?\s?Com|BCA|BBA|Bachelor(?:'s)?(?:\s+of\s+[A-Za-z &]+)?)",
        r"(?:M\.?\s?Tech|M\.?\s?E\.?|M\.?\s?Sc|M\.?\s?A\.?|MCA|MBA|Master(?:'s)?(?:\s+of\s+[A-Za-z &]+)?)",
        r"(?:Ph\.?\s?D\.?|Doctorate)",
    ]
    found: List[str] = []
    for pat in degree_patterns:
        for m in re.findall(rf"\b{pat}\b", text, re.IGNORECASE):
            cleaned = re.sub(r"\s+", " ", m).strip()
            if cleaned.lower() not in [f.lower() for f in found]:
                found.append(cleaned)
    return found[:5]


def _tokenize(text: str) -> List[str]:
    tokens = re.findall(r"[a-zA-Z][a-zA-Z0-9+#./-]{1,}", text.lower())
    return [t for t in tokens if t not in STOPWORDS and len(t) >= 2]


def keyword_similarity(resume_text: str, jd_text: str) -> tuple[float, List[str]]:
    r_tokens = Counter(_tokenize(resume_text))
    j_tokens = Counter(_tokenize(jd_text))
    if not r_tokens or not j_tokens:
        return 0.0, []

    common_terms = set(r_tokens) & set(j_tokens)
    dot = sum(r_tokens[t] * j_tokens[t] for t in common_terms)
    norm_r = math.sqrt(sum(v * v for v in r_tokens.values()))
    norm_j = math.sqrt(sum(v * v for v in j_tokens.values()))
    sim = dot / (norm_r * norm_j) if norm_r and norm_j else 0.0

    # Top JD terms missing from resume
    missing_terms = [
        word for word, _ in j_tokens.most_common(40)
        if word not in r_tokens and len(word) >= 3
    ][:12]
    return min(sim * 1.6, 1.0), missing_terms


def count_quantified_achievements(text: str) -> int:
    hits = re.findall(r"(?:\b\d{1,3}%|\$\s?\d+[\d,.]*[kKmMbB]?|\b\d+\+\s*(?:users|clients|projects|apis|features|requests|services|engineers|team))", text, re.IGNORECASE)
    return len(hits)


def score_match(
    resume_text: str,
    jd_text: str,
) -> Dict[str, Any]:
    resume_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)

    r_names = {s["name"] for s in resume_skills}
    matched_skills = [s for s in jd_skills if s["name"] in r_names]
    missing_skills = [s for s in jd_skills if s["name"] not in r_names]

    # 1. Skill match score (0-100)
    if jd_skills:
        skill_score = round((len(matched_skills) / len(jd_skills)) * 100)
    else:
        # Fallback if JD had no recognized taxonomy skills
        skill_score = min(100, len(resume_skills) * 10)

    # 2. Keyword overlap score (0-100)
    kw_sim, missing_keywords = keyword_similarity(resume_text, jd_text)
    keyword_score = round(kw_sim * 100)

    # 3. Experience alignment score (0-100)
    resume_years = extract_experience_years(resume_text)
    jd_years = extract_experience_years(jd_text)
    if jd_years is None:
        exp_score = 80 if (resume_years and resume_years >= 1) else 65
    elif resume_years is None:
        exp_score = 45
    elif resume_years >= jd_years:
        exp_score = 100
    else:
        exp_score = max(25, round((resume_years / jd_years) * 100))

    # 4. Structure & ATS completeness (0-100)
    sections = detect_sections(resume_text)
    contact = extract_contact_info(resume_text)
    education = extract_education(resume_text)
    quantified = count_quantified_achievements(resume_text)
    word_count = len(resume_text.split())

    section_hits = sum(1 for v in sections.values() if v)
    contact_hits = sum(1 for k in ("email", "phone") if contact.get(k))
    length_pts = 20 if 180 <= word_count <= 1100 else (12 if 80 <= word_count < 180 else 10)
    quant_pts = min(15, quantified * 5)
    format_score = min(
        100,
        round((section_hits / 6) * 45) + (contact_hits * 10) + length_pts + quant_pts,
    )

    overall = round(
        skill_score * 0.55
        + keyword_score * 0.20
        + exp_score * 0.15
        + format_score * 0.10
    )
    overall = max(0, min(100, overall))

    if overall >= 80:
        match_label = "Strong Match"
    elif overall >= 65:
        match_label = "Good Match"
    elif overall >= 45:
        match_label = "Moderate Match"
    else:
        match_label = "Low Match"

    return {
        "score": overall,
        "match_label": match_label,
        "score_breakdown": {
            "skills": skill_score,
            "keywords": keyword_score,
            "experience": exp_score,
            "format": format_score,
        },
        "skills": {
            "matched": matched_skills,
            "missing": missing_skills,
            "resume_all": resume_skills,
            "jd_required": jd_skills,
        },
        "missing_keywords": missing_keywords,
        "experience": {
            "resume_years": resume_years,
            "jd_required_years": jd_years,
        },
        "education": education,
        "contact": contact,
        "sections": sections,
        "metrics": {
            "word_count": word_count,
            "quantified_achievements": quantified,
            "matched_skill_count": len(matched_skills),
            "missing_skill_count": len(missing_skills),
            "jd_skill_count": len(jd_skills),
        },
    }
