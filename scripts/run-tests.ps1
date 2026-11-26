# Run Safar Automated Test Suite
Write-Host "Running Safar 22 End-to-End and Unit Tests..." -ForegroundColor Cyan
$env:PYTHONPATH = "$PSScriptRoot\..\services\api"
& "$PSScriptRoot\..\.venv\Scripts\pytest.exe" "$PSScriptRoot\..\tests\api" -v
