from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import requests
import math
from datetime import datetime, date
from typing import Dict, Any

app = FastAPI(title="Event Finder API")

# Enable CORS for React frontend (allow all localhost ports for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=False,  # Must be False when using "*"
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request models
class SearchRequest(BaseModel):
    address: str
    event_type: Optional[str] = None
    max_distance_km: float
    free_only: Optional[bool] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None


class GeocodeResponse(BaseModel):
    lat: float
    lon: float
    display_name: str


def geocode_address(address: str) -> Dict[str, Any]:
    """Geocode an address using Nominatim API"""
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": address,
        "format": "json",
        "limit": 1
    }
    headers = {
        "User-Agent": "EventFinder/1.0"
    }
    
    try:
        response = requests.get(url, params=params, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        if not data:
            raise HTTPException(status_code=404, detail="Address not found")
        
        result = data[0]
        return {
            "lat": float(result["lat"]),
            "lon": float(result["lon"]),
            "display_name": result["display_name"]
        }
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Geocoding failed: {str(e)}")


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points using Haversine formula (returns km)"""
    R = 6371  # Earth radius in km
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    
    c = 2 * math.asin(math.sqrt(a))
    return R * c


def fetch_toronto_events() -> List[Dict[str, Any]]:
    """Fetch events from Toronto Open Data API"""
    base_url = "https://ckan0.cf.opendata.inter.prod-toronto.ca/api/3/action"
    
    try:
        # Get package info to find the JSON resource URL
        package_url = f"{base_url}/package_show"
        package_params = {"id": "festivals-events"}
        package_response = requests.get(package_url, params=package_params, timeout=10)
        package_response.raise_for_status()
        package_data = package_response.json()
        
        json_url = None
        if package_data.get("success") and "result" in package_data:
            resources = package_data["result"].get("resources", [])
            # Find the JSON resource
            for resource in resources:
                if "json" in resource.get("name", "").lower() or "json" in resource.get("url", "").lower():
                    json_url = resource.get("url")
                    break
        
        # Fallback: use the known JSON resource URL
        if not json_url:
            json_url = "https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/9201059e-43ed-4369-885e-0b867652feac/resource/8900fdb2-7f6c-4f50-8581-b463311ff05d/download/file.json"
        
        # Fetch the JSON file directly
        response = requests.get(json_url, timeout=30)
        response.raise_for_status()
        data = response.json()
        
        # The JSON structure has a "value" key containing the array of events
        if isinstance(data, dict) and "value" in data:
            return data["value"]
        elif isinstance(data, list):
            return data
        else:
            return []
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch events: {str(e)}")


def parse_event_location(event: Dict[str, Any]) -> tuple:
    """Extract latitude and longitude from event location data"""
    try:
        import json
        
        # Try event_locations field (could be list or JSON string)
        if "event_locations" in event and event["event_locations"]:
            locations = event["event_locations"]
            # If it's a string, parse it as JSON
            if isinstance(locations, str):
                try:
                    locations = json.loads(locations)
                except:
                    pass
            
            # Now locations should be a list
            if isinstance(locations, list) and len(locations) > 0:
                location = locations[0]
                
                # Ensure location is a dict
                if not isinstance(location, dict):
                    # Try to parse it if it's a string
                    if isinstance(location, str):
                        try:
                            location = json.loads(location)
                        except:
                            pass
                
                if isinstance(location, dict):
                    # Try location_gps (could be string or list)
                    if "location_gps" in location and location["location_gps"]:
                        gps_data = location["location_gps"]
                        if isinstance(gps_data, str):
                            try:
                                gps_data = json.loads(gps_data)
                            except:
                                pass
                        
                        if isinstance(gps_data, list) and len(gps_data) > 0:
                            gps_item = gps_data[0]
                            if isinstance(gps_item, dict):
                                lat = gps_item.get("gps_lat")
                                lng = gps_item.get("gps_lng")
                                # Check if lat and lng are valid numbers
                                if lat is not None and lng is not None:
                                    try:
                                        lat_float = float(lat)
                                        lng_float = float(lng)
                                        if lat_float != 0.0 and lng_float != 0.0:  # Valid coordinates
                                            return (lat_float, lng_float)
                                    except (ValueError, TypeError):
                                        pass
                    
                    # Fallback: try to geocode the address
                    if "location_address" in location and location["location_address"]:
                        try:
                            geocoded = geocode_address(location["location_address"])
                            return (geocoded["lat"], geocoded["lon"])
                        except:
                            pass
    except Exception as e:
        # Silently fail - we'll try geocoding as fallback
        pass
    
    return (None, None)


def is_future_event(event: Dict[str, Any]) -> bool:
    """Check if event is in the future"""
    try:
        import json
        
        # Check event_enddate
        if "event_enddate" in event and event["event_enddate"]:
            end_date = datetime.fromisoformat(event["event_enddate"].replace("Z", "+00:00"))
            if end_date.replace(tzinfo=None) < datetime.now():
                return False
        
        # Check event_dates (could be list or JSON string)
        if "event_dates" in event and event["event_dates"]:
            dates = event["event_dates"]
            # If it's a string, parse it as JSON
            if isinstance(dates, str):
                dates = json.loads(dates)
            
            # Now dates should be a list
            if isinstance(dates, list) and len(dates) > 0:
                # Get the last date
                last_date_item = dates[-1]
                if isinstance(last_date_item, dict):
                    last_date = last_date_item.get("date")
                    if last_date:
                        # Convert from milliseconds to datetime
                        last_datetime = datetime.fromtimestamp(last_date / 1000)
                        if last_datetime < datetime.now():
                            return False
        
        return True
    except Exception as e:
        print(f"Error checking event date: {e}")
        return True  # If we can't determine, include it


@app.get("/")
def root():
    return {"message": "Event Finder API"}


class GeocodeRequest(BaseModel):
    address: str


@app.post("/api/geocode")
def geocode(request: GeocodeRequest):
    """Geocode an address"""
    result = geocode_address(request.address)
    return result


def get_event_date_range(event: Dict[str, Any]) -> tuple:
    """Return (start_date, end_date) as date objects if available"""
    from datetime import date
    start_candidates = []
    end_candidates = []

    def add_candidate(value, is_start=True):
        if not value:
            return
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if is_start:
                start_candidates.append(dt.date())
            else:
                end_candidates.append(dt.date())
        except ValueError:
            pass

    add_candidate(event.get("event_startdate"), is_start=True)
    add_candidate(event.get("event_enddate"), is_start=False)

    if event.get("event_dates"):
        import json
        dates_data = event["event_dates"]
        if isinstance(dates_data, str):
            try:
                dates_data = json.loads(dates_data)
            except json.JSONDecodeError:
                dates_data = []
        if isinstance(dates_data, list):
            for item in dates_data:
                if isinstance(item, dict):
                    timestamp = item.get("date")
                    if isinstance(timestamp, (int, float)):
                        try:
                            dt = datetime.fromtimestamp(timestamp / 1000)
                            start_candidates.append(dt.date())
                            end_candidates.append(dt.date())
                        except (OSError, ValueError):
                            continue

    event_start = min(start_candidates) if start_candidates else None
    event_end = max(end_candidates + start_candidates) if (end_candidates or start_candidates) else None

    if event_start and not event_end:
        event_end = event_start
    if event_end and not event_start:
        event_start = event_end

    return event_start, event_end


def parse_user_date(date_str: Optional[str]) -> Optional[date]:
    if not date_str:
        return None
    try:
        return datetime.fromisoformat(date_str).date()
    except ValueError:
        try:
            return datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return None


@app.post("/api/search")
def search_events(request: SearchRequest):
    """Search for events based on user criteria"""
    # Geocode user address
    user_location = geocode_address(request.address)
    
    # Fetch all events
    all_events = fetch_toronto_events()
    
    # Filter and process events
    filtered_events = []
    current_date = datetime.now()
    
    user_start = parse_user_date(request.start_date)
    user_end = parse_user_date(request.end_date)
    if user_start and user_end and user_end < user_start:
        user_start, user_end = user_end, user_start

    for event in all_events:
        # Skip past events
        if not is_future_event(event):
            continue
        
        # Filter by event type
        if request.event_type:
            event_categories = event.get("event_category", [])
            # If it's already a list, use it; if it's a string, try to parse it
            if isinstance(event_categories, str):
                import json
                try:
                    event_categories = json.loads(event_categories)
                except:
                    event_categories = [event_categories]
            # Ensure it's a list
            if not isinstance(event_categories, list):
                event_categories = [event_categories] if event_categories else []
            
            if request.event_type not in event_categories:
                continue
        
        # Filter by free/paid
        if request.free_only is not None:
            is_free = event.get("free_event") == "Yes"
            if request.free_only and not is_free:
                continue
            if not request.free_only and is_free:
                continue
        
        # Filter by date range if specified
        if user_start or user_end:
            event_start_date, event_end_date = get_event_date_range(event)

            if user_start and event_end_date and event_end_date < user_start:
                continue
            if user_end and event_start_date and event_start_date > user_end:
                continue
            if (user_start or user_end) and not (event_start_date or event_end_date):
                continue

        # Get event location
        event_lat, event_lon = parse_event_location(event)
        
        # If we can't parse location, skip this event (can't calculate distance)
        if event_lat is None or event_lon is None:
            # Try one more time with geocoding if we have an address
            if "event_locations" in event and event["event_locations"]:
                try:
                    import json
                    locations = event["event_locations"]
                    if isinstance(locations, str):
                        locations = json.loads(locations)
                    if isinstance(locations, list) and len(locations) > 0:
                        location = locations[0]
                        if isinstance(location, dict) and "location_address" in location:
                            try:
                                geocoded = geocode_address(location["location_address"])
                                event_lat = geocoded["lat"]
                                event_lon = geocoded["lon"]
                            except:
                                continue
                        else:
                            continue
                    else:
                        continue
                except:
                    continue
            else:
                continue
        
        # Calculate distance
        distance = haversine_distance(
            user_location["lat"],
            user_location["lon"],
            event_lat,
            event_lon
        )
        
        # Filter by distance
        if distance > request.max_distance_km:
            continue
        
        # Format event data
        event_data = {
            "id": event.get("id"),
            "name": event.get("event_name"),
            "short_name": event.get("short_name"),
            "description": event.get("event_description"),
            "short_description": event.get("short_description"),
            "category": event.get("event_category"),
            "start_date": event.get("event_startdate"),
            "end_date": event.get("event_enddate"),
            "free_event": event.get("free_event") == "Yes",
            "cost_notes": event.get("cost_notes"),
            "price_adult": event.get("event_price_adult"),
            "price_child": event.get("event_price_child"),
            "price_senior": event.get("event_price_senior"),
            "price_youth": event.get("event_price_youth"),
            "price_student": event.get("event_price_student"),
            "website": event.get("event_website"),
            "email": event.get("event_email"),
            "telephone": event.get("event_telephone"),
            "location_address": None,
            "location_name": None,
            "distance_km": round(distance, 2),
            "latitude": event_lat,
            "longitude": event_lon,
            "event_dates": event.get("event_dates"),
            "event_image": event.get("event_image"),
            "image_url": None,  # Will be set below
        }
        
        # Construct image URL if available
        # Toronto images are stored with bin_id and can be accessed via their file API
        if "event_image" in event and event["event_image"]:
            images = event["event_image"]
            if isinstance(images, list) and len(images) > 0:
                image_data = images[0]
                if isinstance(image_data, dict):
                    bin_id = image_data.get("bin_id")
                    file_name = image_data.get("file_name")
                    if bin_id:
                        # Toronto uses secure.toronto.ca for file API
                        # Format: https://secure.toronto.ca/webapps/CC/fileAPI/[path]/[bin_id]
                        # For events, the path appears to be edc_eventcal
                        event_data["image_url"] = f"https://secure.toronto.ca/webapps/CC/fileAPI/edc_eventcal/{bin_id}"
                    elif file_name:
                        # Fallback: try with filename if bin_id not available
                        event_data["image_url"] = f"https://www.toronto.ca/wp-content/uploads/events/{file_name}"

        # Extract location info
        if "event_locations" in event and event["event_locations"]:
            try:
                import json
                locations = event["event_locations"]
                # If it's a string, parse it as JSON
                if isinstance(locations, str):
                    locations = json.loads(locations)
                # Now locations should be a list
                if isinstance(locations, list) and len(locations) > 0:
                    location = locations[0]
                    if isinstance(location, dict):
                        event_data["location_address"] = location.get("location_address")
                        event_data["location_name"] = location.get("location_name")
            except:
                pass
        
        filtered_events.append(event_data)
    
    # Remove duplicates by multiple criteria:
    # 1. Same ID (definitive duplicate)
    # 2. Same name + location + start date (likely same event, different IDs in API)
    seen_ids = set()
    seen_combinations = {}  # (name, location, start_date) -> event
    unique_events = []
    
    for event in filtered_events:
        event_id = event.get("id")
        event_name = (event.get("name") or event.get("short_name") or "").lower().strip()
        location = ((event.get("location_address") or event.get("location_name") or "")).lower().strip()
        start_date = event.get("start_date") or ""
        start_date_part = start_date[:10] if start_date and len(start_date) >= 10 else ""
        
        # Check by ID first (most reliable)
        is_duplicate = False
        if event_id and event_id in seen_ids:
            is_duplicate = True
        elif event_id:
            seen_ids.add(event_id)
        
        # If not duplicate by ID, check by name+location+date
        if not is_duplicate and event_name:
            combination_key = (event_name, location, start_date_part)
            
            if combination_key in seen_combinations:
                # Duplicate by combination - keep the one with shorter distance
                existing = seen_combinations[combination_key]
                if event["distance_km"] < existing["distance_km"]:
                    # Remove existing and add new one
                    unique_events.remove(existing)
                    unique_events.append(event)
                    seen_combinations[combination_key] = event
                # If existing is closer, skip this one
                is_duplicate = True
        
        # Add event if it's not a duplicate
        if not is_duplicate:
            unique_events.append(event)
            if event_name:
                combination_key = (event_name, location, start_date_part)
                seen_combinations[combination_key] = event
    
    # Sort by distance
    unique_events.sort(key=lambda x: x["distance_km"])
    
    return {
        "user_location": user_location,
        "events": unique_events,
        "total_count": len(unique_events)
    }


@app.get("/api/debug")
def debug_info():
    """Debug endpoint to check event parsing"""
    events = fetch_toronto_events()
    total = len(events)
    future_count = 0
    with_location = 0
    with_valid_location = 0
    
    for event in events[:100]:  # Check first 100
        if is_future_event(event):
            future_count += 1
            lat, lon = parse_event_location(event)
            if lat is not None and lon is not None:
                with_location += 1
                if lat != 0.0 and lon != 0.0:
                    with_valid_location += 1
    
    return {
        "total_events": total,
        "future_events_sample": future_count,
        "with_location_sample": with_location,
        "with_valid_location_sample": with_valid_location
    }


@app.get("/api/event-types")
def get_event_types():
    """Get all available event types"""
    events = fetch_toronto_events()
    event_types = set()
    
    for event in events:
        if not is_future_event(event):
            continue
        
        categories = event.get("event_category", [])
        # If it's already a list, use it; if it's a string, try to parse it
        if isinstance(categories, str):
            import json
            try:
                categories = json.loads(categories)
            except:
                categories = [categories]
        # Ensure it's a list
        if not isinstance(categories, list):
            categories = [categories] if categories else []
        
        for category in categories:
            if category:
                event_types.add(category)
    
    return {"event_types": sorted(list(event_types))}


if __name__ == "__main__":
    import uvicorn
    import sys
    
    # Check if port 8000 is available, if not use 8001
    port = 8000
    if len(sys.argv) > 1:
        port = int(sys.argv[1])
    
    try:
        uvicorn.run(app, host="0.0.0.0", port=port)
    except OSError as e:
        if e.errno == 10048:  # Port already in use
            print(f"\n⚠️  Port {port} is already in use!")
            print(f"💡 The backend is likely already running on port {port}")
            print(f"💡 Check http://localhost:{port}/ to verify")
            print(f"💡 Or use a different port: python main.py 8001\n")
        raise

