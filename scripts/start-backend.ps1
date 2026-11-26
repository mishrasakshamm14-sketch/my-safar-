# Start Safar FastAPI Backend Server
Write-Host "Starting Safar FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
$env:PYTHONPATH = "$PSScriptRoot\..\services\api"
& "$PSScriptRoot\..\.venv\Scripts\uvicorn.exe" app.main:app --host 0.0.0.0 --port 8000 --reload
