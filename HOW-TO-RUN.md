# How to Run Event Finder

## The Problem
The error `ERR_CONNECTION_REFUSED` means the **backend server is not running**. You need to start both the backend AND frontend.

## Solution: Start Both Servers

### Step 1: Start the Backend Server

**Option A: Using the batch file (Easiest)**
1. Double-click `start-backend.bat` in the project root
2. A window will open showing the server starting
3. **Keep this window open** - you should see:
   ```
   INFO:     Uvicorn running on http://0.0.0.0:8000
   ```

**Option B: Using PowerShell/Command Prompt**
1. Open PowerShell or Command Prompt
2. Navigate to the project:
   ```powershell
   cd C:\Users\georg\EventFinder
   ```
3. Run:
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   python main.py
   ```

### Step 2: Start the Frontend (in a NEW window)

**Option A: Using the batch file**
1. Double-click `start-frontend.bat` in the project root
2. A new window will open
3. Wait for it to say:
   ```
   Local:   http://localhost:5173/
   ```

**Option B: Using PowerShell/Command Prompt**
1. Open a **NEW** PowerShell/Command Prompt window
2. Navigate to the project:
   ```powershell
   cd C:\Users\georg\EventFinder
   ```
3. Run:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

### Step 3: Open in Browser

Once both are running:
- Open your browser
- Go to: `http://localhost:5173`

## Quick Checklist

✅ Backend running? Check: `http://localhost:8000` should show `{"message":"Event Finder API"}`  
✅ Frontend running? Check: `http://localhost:5173` should show the Event Finder app  
✅ Both running? Try searching for events!

## Troubleshooting

### "Python not found"
- Make sure Python 3.8+ is installed
- Try `python3` instead of `python`

### "npm not found"
- Install Node.js from https://nodejs.org

### "Port 8000 already in use"
- Close the program using port 8000
- Or change the port in `backend/main.py` (last line)

### "Port 5173 already in use"
- Vite will automatically use the next available port
- Check the terminal for the actual port number

### Backend won't start
- Make sure you're in the `backend` folder
- Make sure virtual environment is activated (you should see `(venv)` in your prompt)
- Try: `pip install -r requirements.txt` again

## Testing the Backend

Open a browser and go to:
- `http://localhost:8000/` - Should show: `{"message":"Event Finder API"}`
- `http://localhost:8000/api/event-types` - Should show event types JSON

If these work, the backend is running correctly!

