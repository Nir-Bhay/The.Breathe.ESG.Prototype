#!/bin/bash
echo "======================================================================="
echo "             Breathe ESG — Dev Platform Control Panel                  "
echo "======================================================================="
echo ""
echo "Launching Breathe ESG Django backend and React Vite frontend..."
echo ""

# Launch Django backend in background
echo "Starting Django Backend REST API on http://localhost:8000..."
cd backend
source ./venv/bin/activate || source ./venv/Scripts/activate
python manage.py runserver &
BACKEND_PID=$!
cd ..

# Give backend 2 seconds to initialize
sleep 2

# Launch React Vite frontend
echo "Starting React Vite Dev Server on http://localhost:3000..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "======================================================================="
echo "Services are running!"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:8000"
echo "Press [CTRL+C] to stop all processes."
echo "======================================================================="
echo ""

# Trap Ctrl+C to kill both background processes
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT

# Wait for background processes to keep bash running
wait
