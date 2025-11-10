# Fix: No Events Showing

## Problem
Events are not showing up even though they exist in the API.

## Solution Applied
I've fixed the location parsing code to properly handle GPS coordinates from the Toronto API.

## ⚠️ IMPORTANT: Restart Required

**The backend MUST be restarted** for the fixes to take effect.

### Steps to Restart:

1. **Stop the current backend:**
   - Find the terminal window running the backend
   - Press `Ctrl+C` to stop it
   - OR double-click `stop-backend.bat`

2. **Start it again:**
   - Double-click `start-backend.bat`
   - OR run manually:
     ```powershell
     cd backend
     .\venv\Scripts\Activate.ps1
     python main.py
     ```

3. **Wait for it to start** (you should see):
   ```
   INFO:     Uvicorn running on http://0.0.0.0:8000
   ```

4. **Test the search again** in the frontend

## What Was Fixed

1. **Improved location parsing** - Better handling of GPS coordinates
2. **Added fallback geocoding** - If GPS parsing fails, tries to geocode the address
3. **Better error handling** - More robust parsing of JSON strings

## Test Address

Use: **Toronto City Hall** or **100 Queen St W, Toronto**

Distance: **50 km** (should find many events)

## If Still No Events

After restarting, if you still see no events, check:
1. Open `http://localhost:8000/api/debug` in your browser
2. This will show you how many events have valid locations
3. Share the results if there's still an issue

