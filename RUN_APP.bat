@echo off
REM Project Pixis - Quick Start Batch File
REM Run this to start both Backend and Frontend

echo.
echo ===============================================
echo   Project Pixis - Fake/Real Image Detection
echo ===============================================
echo.

REM Get the project root
cd /d "%~dp0"
set PROJECT_ROOT=%cd%

echo Starting services...
echo.

REM Start Backend
echo [BACKEND] Starting Flask API on port 5000...
start "Project Pixis - Backend" cmd /k "cd %PROJECT_ROOT%\Backend && .\.venv\Scripts\python.exe app.py"

timeout /t 3 /nobreak

REM Start Frontend
echo [FRONTEND] Starting React app...
start "Project Pixis - Frontend" cmd /k "cd %PROJECT_ROOT%\frontend && npm run dev"

timeout /t 3 /nobreak

echo.
echo ===============================================
echo   Services Started!
echo ===============================================
echo.
echo BACKEND:  http://localhost:5000
echo FRONTEND: http://localhost:3000 (or next available port)
echo.
echo Close the terminal windows to stop the services.
echo.
pause
