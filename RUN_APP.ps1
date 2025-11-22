# Project Pixis - Full Stack ML App Startup Script
# Run this script to start both Backend and Frontend

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  Project Pixis - Fake/Real Image Detection" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Get the project root directory
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $projectRoot "Backend"
$frontendPath = Join-Path $projectRoot "frontend"

Write-Host "📁 Project Root: $projectRoot" -ForegroundColor Green
Write-Host ""

# ============================================
# BACKEND SETUP
# ============================================
Write-Host "🚀 Starting BACKEND (Flask API)..." -ForegroundColor Yellow
Write-Host "   Location: $backendPath" -ForegroundColor Gray

# Kill any existing Python processes
Write-Host "   Cleaning up old processes..." -ForegroundColor Gray
Get-Process -Name python* -ErrorAction SilentlyContinue | Where-Object {$_.Path -like "*Backend*" -or $_.CommandLine -like "*app.py*"} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# Start Backend in new window
$backendCmd = @"
cd '$backendPath'
.\.venv\Scripts\python.exe app.py
"@

$backendProcess = Start-Process -FilePath "pwsh.exe" -ArgumentList "-NoExit", "-Command", $backendCmd -PassThru
Write-Host "   ✅ Backend started (PID: $($backendProcess.Id))" -ForegroundColor Green
Write-Host "   📍 Backend URL: http://localhost:5000" -ForegroundColor Green
Write-Host ""

# Wait for backend to be ready
Write-Host "   Waiting for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 3

# Test backend connection
$backendReady = $false
$attempts = 0
do {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/models" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            Write-Host "   ✅ Backend is responding" -ForegroundColor Green
            $models = $response.Content | ConvertFrom-Json
            Write-Host "   📊 Loaded Models:" -ForegroundColor Cyan
            foreach ($m in $models.models) {
                $acc = if ($m.metrics.accuracy) { "{0:P1}" -f $m.metrics.accuracy } else { "N/A" }
                Write-Host "      • $($m.id): $acc" -ForegroundColor White
            }
        }
    } catch {
        $attempts++
        if ($attempts -lt 5) {
            Write-Host "   ⏳ Waiting... (attempt $attempts/5)" -ForegroundColor Gray
            Start-Sleep -Seconds 2
        }
    }
} while (-not $backendReady -and $attempts -lt 5)

if (-not $backendReady) {
    Write-Host "   ⚠️  Backend not responding - Check the backend window for errors" -ForegroundColor Yellow
}

Write-Host ""

# ============================================
# FRONTEND SETUP
# ============================================
Write-Host "🚀 Starting FRONTEND (React + Vite)..." -ForegroundColor Yellow
Write-Host "   Location: $frontendPath" -ForegroundColor Gray

# Start Frontend in new window
$frontendCmd = @"
cd '$frontendPath'
npm run dev
"@

$frontendProcess = Start-Process -FilePath "pwsh.exe" -ArgumentList "-NoExit", "-Command", $frontendCmd -PassThru
Write-Host "   ✅ Frontend started (PID: $($frontendProcess.Id))" -ForegroundColor Green
Write-Host "   📍 Frontend will be available at: http://localhost:3000 (or next available port)" -ForegroundColor Green
Write-Host ""

# ============================================
# SUMMARY
# ============================================
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  ✅ APP IS RUNNING" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 BACKEND (Flask API):" -ForegroundColor Cyan
Write-Host "   URL: http://localhost:5000" -ForegroundColor White
Write-Host "   Models: 3 trained models (SGD, KNN, SGD v2)" -ForegroundColor White
Write-Host ""
Write-Host "🎨 FRONTEND (React):" -ForegroundColor Cyan
Write-Host "   URL: http://localhost:3000" -ForegroundColor White
Write-Host "   Check the other terminal window for the exact port" -ForegroundColor White
Write-Host ""
Write-Host "📚 HOW TO USE:" -ForegroundColor Cyan
Write-Host "   1. Open your browser to http://localhost:3000 (check frontend window)" -ForegroundColor White
Write-Host "   2. Upload a REAL or FAKE image" -ForegroundColor White
Write-Host "   3. View predictions from all 3 models" -ForegroundColor White
Write-Host "   4. Toggle between OVERLAY/HEATMAP/ORIGINAL modes" -ForegroundColor White
Write-Host "   5. Adjust heatmap transparency with the alpha slider" -ForegroundColor White
Write-Host ""
Write-Host "🛑 TO STOP:" -ForegroundColor Yellow
Write-Host "   Close both terminal windows or press Ctrl+C in each" -ForegroundColor Gray
Write-Host ""
Write-Host "⚙️  MODELS INFORMATION:" -ForegroundColor Cyan
Write-Host "   • Model 1 (SGD):       66.2% accuracy - Log Loss classifier" -ForegroundColor White
Write-Host "   • Model 2 (KNN):       65.3% accuracy - k-Nearest Neighbors (k=5)" -ForegroundColor White
Write-Host "   • Model 3 (SGD v2):    67.6% accuracy - Hinge Loss classifier" -ForegroundColor White
Write-Host ""
Write-Host "💡 TROUBLESHOOTING:" -ForegroundColor Yellow
Write-Host "   Backend not starting?" -ForegroundColor Gray
Write-Host "      → Check Backend terminal for error messages" -ForegroundColor Gray
Write-Host "   Frontend not loading?" -ForegroundColor Gray
Write-Host "      → Check if npm packages are installed: 'npm install'" -ForegroundColor Gray
Write-Host "   Models showing wrong accuracy?" -ForegroundColor Gray
Write-Host "      → Backend may be loading mock data - restart backend" -ForegroundColor Gray
Write-Host ""

# Keep main window open
Write-Host "Press Enter to exit (this will close both services)..." -ForegroundColor Yellow
Read-Host

# Cleanup
Write-Host ""
Write-Host "🛑 Shutting down services..." -ForegroundColor Yellow
Stop-Process -Id $backendProcess.Id -ErrorAction SilentlyContinue
Stop-Process -Id $frontendProcess.Id -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
Write-Host "✅ Services stopped" -ForegroundColor Green
