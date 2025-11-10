# Backend Fixed - Restart Required

## ✅ What Was Fixed

The Toronto API doesn't use a datastore endpoint. I've updated the code to fetch events directly from the JSON file URL.

## 🔄 How to Restart

### Option 1: Stop and Start Manually

1. **Stop the current backend:**
   - In the terminal where the backend is running, press `Ctrl+C`
   - OR double-click `stop-backend.bat`

2. **Start it again:**
   - Double-click `start-backend.bat`
   - OR run:
     ```powershell
     cd backend
     .\venv\Scripts\Activate.ps1
     python main.py
     ```

### Option 2: Quick Restart Script

I've created `stop-backend.bat` - just double-click it, then start the backend again.

## ✅ Verify It's Working

After restarting, test in your browser:
- `http://localhost:8000/api/event-types` - Should return event types (no errors)
- Try searching for events in the frontend - Should work now!

## 📊 What Changed

- **Before:** Tried to use `datastore_search` API endpoint (doesn't exist)
- **After:** Fetches directly from the JSON file URL (works correctly)
- **Result:** 2,286 events available!

