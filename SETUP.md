# Quick Setup Guide

## Step-by-Step Setup

### 1. Backend Setup

Open a terminal and run:

```bash
# Navigate to backend
cd backend

# Create virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# OR on macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

The backend should now be running on `http://localhost:8000`

### 2. Frontend Setup

Open a **new terminal** (keep the backend running) and run:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend should now be running on `http://localhost:5173`

### 3. Using the Application

1. Open your browser and go to `http://localhost:5173`
2. Enter a Toronto address (e.g., "City Hall, Toronto, ON")
3. Select filters (optional)
4. Click "Search Events"
5. Browse the results!

## Troubleshooting

### Backend Issues

- **Port 8000 already in use**: Change the port in `backend/main.py` (last line)
- **Module not found**: Make sure virtual environment is activated and dependencies are installed
- **API errors**: Check your internet connection

### Frontend Issues

- **Port 5173 already in use**: Vite will automatically use the next available port
- **Module not found**: Run `npm install` again
- **Can't connect to backend**: Make sure backend is running on port 8000

### API Issues

- **Geocoding fails**: Nominatim has rate limits. Wait a moment and try again
- **No events found**: Try increasing the distance or removing filters
- **Events not loading**: Check if Toronto Open Data API is accessible

## Testing the APIs

### Test Backend Directly

```bash
# Test geocoding
curl -X POST http://localhost:8000/api/geocode -H "Content-Type: application/json" -d "{\"address\": \"Toronto City Hall\"}"

# Test event types
curl http://localhost:8000/api/event-types

# Test search
curl -X POST http://localhost:8000/api/search -H "Content-Type: application/json" -d "{\"address\": \"Toronto City Hall\", \"max_distance_km\": 10}"
```

## Production Deployment

For production:
1. Set up environment variables for API keys (if needed)
2. Use a production WSGI server (e.g., Gunicorn) for backend
3. Build the React app: `npm run build`
4. Serve the built files with a web server (e.g., Nginx)

