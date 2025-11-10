@echo off
echo Stopping Event Finder Backend...
echo.

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8000') do (
    echo Killing process %%a on port 8000...
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 /nobreak >nul

echo Checking if port 8000 is free...
netstat -ano | findstr :8000
if %errorlevel% == 0 (
    echo Port 8000 is still in use. You may need to manually close the application.
) else (
    echo Port 8000 is now free!
)

pause

