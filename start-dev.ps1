# Start all three services (FastAPI AI service, Laravel backend, React Vite frontend)
# Usage: powershell -ExecutionPolicy Bypass -File .\start-dev.ps1

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting AI Resume Analyzer services..." -ForegroundColor Cyan

# 1. Python FastAPI AI Service (port 8001)
$AiDir = Join-Path $Root "ai-service"
$PyExe = Join-Path $AiDir ".venv\Scripts\python.exe"
if (-not (Test-Path $PyExe)) {
    Write-Host "[WARN] Python venv not found at $PyExe. Run setup first." -ForegroundColor Yellow
} else {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$AiDir'; & '$PyExe' -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload" -WindowStyle Normal
    Write-Host "[OK] FastAPI AI service starting on http://127.0.0.1:8001" -ForegroundColor Green
}

# 2. Laravel Backend API (port 8002)
$BackendDir = Join-Path $Root "backend"
$PhpExe = if (Test-Path "C:\xampp\php\php.exe") { "C:\xampp\php\php.exe" } else { "php" }
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$BackendDir'; & '$PhpExe' artisan serve --host=127.0.0.1 --port=8002" -WindowStyle Normal
Write-Host "[OK] Laravel API starting on http://127.0.0.1:8002" -ForegroundColor Green

# 3. React Vite Frontend (port 5173)
$FrontendDir = Join-Path $Root "frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontendDir'; npm.cmd run dev" -WindowStyle Normal
Write-Host "[OK] React frontend starting on http://127.0.0.1:5173" -ForegroundColor Green

Write-Host ""
Write-Host "Make sure GEMINI_API_KEY is set in ai-service\.env (no database required)." -ForegroundColor Gray
Write-Host "Open http://127.0.0.1:5173 in your browser." -ForegroundColor Cyan
