@echo off
echo =======================================================================
echo              Breathe ESG — Dev Platform Control Panel                  
echo =======================================================================
echo.
echo Launching Breathe ESG Django backend and React Vite frontend...
echo.

:: Launch Django backend in a separate terminal window
echo Starting Django Backend REST API on http://localhost:8000...
start "Breathe ESG Backend Server" cmd /k "cd backend && .\venv\Scripts\activate.bat && python manage.py runserver"

:: Give backend 2 seconds to initialize
timeout /t 2 /nobreak > nul

:: Launch React Vite frontend
echo Starting React Vite Dev Server on http://localhost:3000...
start "Breathe ESG Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo =======================================================================
echo Services are spawning!
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:8000
echo =======================================================================
echo.
pause
