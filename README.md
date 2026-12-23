# AI Resume Analyzer (ResumeIQ)

Stateless full-stack AI Resume Analyzer powered by **React (Vite + Tailwind CSS)**, **Laravel 12 (PHP API Gateway)**, **Python FastAPI**, and **Google Gemini API (`gemini-2.5-flash`)**.

No login, no registration, and no database storage required — anyone can upload a resume (`PDF`, `DOCX`, or `TXT`) with a job description and instantly get an ATS match score, matched/missing skills, and actionable AI feedback from Gemini. Uploaded files are never permanently saved on disk or in a database.

## Architecture

```text
React (Vite SPA :5173)
   │  POST /api/analyze (multipart upload)
   ▼
Laravel 12 Stateless API Gateway (:8002)
   │  Validates & forwards stream (no DB, no file storage)
   ▼
Python FastAPI (:8001)
   ├─ PDF/DOCX/TXT Extraction (PyMuPDF + pypdf + python-docx + optional Tesseract OCR)
   ├─ Gemini Embeddings (gemini-embedding-001) for true semantic vector similarity
   ├─ Any-field dynamic skill matching & weighted ATS scoring
   └─ Google Gemini AI (gemini-2.5-flash + automatic fallback) for coaching & rewrites
```

## Project Structure

- `frontend/` — React + Vite + Tailwind CSS animated SPA
- `backend/` — Laravel 12 stateless API gateway (validates & forwards requests)
- `ai-service/` — Python 3.12 FastAPI service (extraction, OCR fallback, NLP, Gemini client)
- `start-dev.ps1` — Launches all three services in separate terminals

## Prerequisites

- PHP 8.2+ & Composer
- Node.js 18+
- Python 3.12+
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey) in `ai-service/.env`:
  ```env
  GEMINI_API_KEY=your_api_key_here
  GEMINI_MODEL=gemini-2.5-flash
  ```
- *(Optional)* [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) for scanned PDFs and image resumes

## Quick Start

Run from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

Then open **http://127.0.0.1:5173**.

### Manual Startup

**1. FastAPI AI Service**
```powershell
cd ai-service
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

**2. Laravel API Gateway**
```powershell
cd backend
php artisan serve --host=127.0.0.1 --port=8002
```

**3. React Frontend**
```powershell
cd frontend
npm.cmd run dev
```

## API Endpoints

### Laravel Gateway (`http://127.0.0.1:8002/api`)
- `GET  /health` — Gateway + FastAPI + Gemini live status
- `POST /analyze` — Upload `resume` file + `job_description` (`+ job_title`, `use_ai`), returns full analysis JSON without saving to any DB

### Python FastAPI (`http://127.0.0.1:8001`)
- `GET  /health` — Service, OCR, and Gemini availability
- `POST /analyze` — Extract PDF/DOCX/TXT, compute ATS score & skills, generate Gemini feedback JSON
