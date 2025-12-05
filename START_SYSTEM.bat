@echo off
echo ========================================
echo Starting Medical Diagnosis System
echo ========================================
echo.

echo [1/3] Checking model status...
python check_model.py
echo.

echo [2/3] Starting Flask Backend...
start "Flask Backend" cmd /k "cd backend && python app.py"
timeout /t 3 /nobreak >nul
echo.

echo [3/3] Starting React Frontend...
start "React Frontend" cmd /k "cd frontend && npm start"
timeout /t 3 /nobreak >nul
echo.

echo ========================================
echo System Started!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul









