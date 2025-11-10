@echo off
echo ========================================
echo   Event Finder - Backend Server
echo ========================================
echo.

cd /d %~dp0backend

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing/updating dependencies...
pip install -q -r requirements.txt

echo.
echo ========================================
echo   Starting server on http://localhost:8000
echo   Press Ctrl+C to stop the server
echo ========================================
echo.

python main.py

pause

