# Start Safar Frontend Dev Server
Write-Host "Starting Safar Frontend Dev Server on http://localhost:3000..." -ForegroundColor Green
$env:PATH = "$PSScriptRoot\..\.tools\node;" + $env:PATH
Set-Location "$PSScriptRoot\..\apps\web"
& "$PSScriptRoot\..\.tools\node\npm.cmd" run dev
