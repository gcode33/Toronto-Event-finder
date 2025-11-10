@echo off
echo Starting Event Finder Frontend...
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting development server on http://localhost:5173
call npm run dev
pause

