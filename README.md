# Event Finder 🎉

A web application that helps users discover events in Toronto based on their location, preferred event type, distance, and cost preferences.

## Features

- 🔍 **Address-based Search**: Enter your address and find events near you
- 📍 **Distance Filtering**: Set maximum distance (1-100 km) from your location
- 🎭 **Event Type Filtering**: Filter by specific event categories or view all events
- 💰 **Cost Filtering**: Filter by free events, paid events, or view all
- 📆 **Date Filtering**: Choose a date range to only see events happening when you can go
- 📅 **Future Events Only**: Automatically filters out past events
- 📱 **Responsive Design**: Beautiful, modern UI built with React and Tailwind CSS

## Tech Stack

### Backend
- **Python 3.8+**
- **FastAPI**: Modern, fast web framework
- **Requests**: HTTP library for API calls
- **Nominatim API**: Free geocoding service (OpenStreetMap)
- **Toronto Open Data API**: Free events data

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client

## Setup Instructions

### Run with Docker (recommended)

1. Ensure Docker Desktop is running.
2. From the project root, build and start the containers:
   ```bash
   docker compose up --build
   ```
3. Open the application at `http://localhost:3000`.

The frontend is served by Nginx and automatically proxies API calls to the backend container. Both services restart on code changes only after rebuilding the images.

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the backend server:
```bash
python main.py
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

> **Optional:** Create a `.env` file in `frontend/` and set `VITE_API_URL=http://localhost:8000` if you prefer explicit configuration. By default, the development server proxies `/api` requests to the backend.

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. Open your browser and go to `http://localhost:5173`
2. Enter your address in Toronto (e.g., "123 Main St, Toronto, ON")
3. (Optional) Select an event type from the dropdown
4. (Optional) Pick a date range for when you plan to attend events
5. Adjust the maximum distance slider
6. (Optional) Filter by cost (All Events, Free Only, or Paid Only)
7. Click "Search Events" to see results
8. Events are displayed in cards sorted by distance from your location

## API Endpoints

### `POST /api/geocode`
Geocode an address to get coordinates.

**Request:**
```json
{
  "address": "123 Main St, Toronto, ON"
}
```

**Response:**
```json
{
  "lat": 43.6532,
  "lon": -79.3832,
  "display_name": "123 Main St, Toronto, ON, Canada"
}
```

### `POST /api/search`
Search for events based on criteria.

**Request:**
```json
{
  "address": "123 Main St, Toronto, ON",
  "event_type": "Arts/Exhibits",
  "max_distance_km": 25,
  "free_only": true
}
```

**Response:**
```json
{
  "user_location": {
    "lat": 43.6532,
    "lon": -79.3832,
    "display_name": "..."
  },
  "events": [...],
  "total_count": 10
}
```

### `GET /api/event-types`
Get all available event types.

**Response:**
```json
{
  "event_types": ["Arts/Exhibits", "Sports", ...]
}
```

## Project Structure

```
EventFinder/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchForm.jsx
│   │   │   └── EventCard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## Notes

- The application uses the **Nominatim API** (OpenStreetMap) for geocoding, which is free but requires a User-Agent header
- The **Toronto Open Data API** is free and doesn't require authentication
- Distance calculation uses the Haversine formula for accurate distance between coordinates
- Events are automatically filtered to show only future events
- The backend includes CORS middleware to allow requests from the React frontend

## Troubleshooting

- **Backend won't start**: Make sure Python 3.8+ is installed and all dependencies are installed
- **Frontend won't start**: Make sure Node.js 16+ is installed and run `npm install`
- **No events found**: Try increasing the distance or removing filters
- **Geocoding fails**: Check your internet connection and ensure the address is valid

## License

This project is open source and available for personal and educational use.

