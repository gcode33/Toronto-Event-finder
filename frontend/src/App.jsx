import { useState, useEffect } from 'react'
import axios from 'axios'
import SearchForm from './components/SearchForm'
import EventCard from './components/EventCard'
import EventDetailsModal from './components/EventDetailsModal'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
const apiClient = axios.create({
  baseURL: API_BASE_URL,
})

function App() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [eventTypes, setEventTypes] = useState([])
  const [userLocation, setUserLocation] = useState(null)
  const [totalCount, setTotalCount] = useState(0)
  const [selectedEvent, setSelectedEvent] = useState(null)

  useEffect(() => {
    // Fetch event types on mount
    fetchEventTypes()
  }, [])

  const fetchEventTypes = async () => {
    try {
      const response = await apiClient.get('/event-types', {
        timeout: 60000 // 60 second timeout
      })
      setEventTypes(response.data.event_types)
    } catch (err) {
      console.error('Error fetching event types:', err)
    }
  }

  const handleSearch = async (searchParams) => {
    setLoading(true)
    setError(null)
    setEvents([])
    
    try {
      const response = await apiClient.post('/search', {
        address: searchParams.address,
        event_type: searchParams.eventType || null,
        max_distance_km: searchParams.maxDistance,
        free_only: searchParams.freeOnly !== null ? searchParams.freeOnly : null,
        start_date: searchParams.startDate,
        end_date: searchParams.endDate
      }, {
        timeout: 120000 // 2 minute timeout for search (includes geocoding + fetching events)
      })
      
      setEvents(response.data.events)
      setUserLocation(response.data.user_location)
      setTotalCount(response.data.total_count)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to search events')
      console.error('Error searching events:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-3 tracking-tight">
            Event Finder
          </h1>
          <p className="text-lg text-gray-600 font-normal">
            Discover amazing events near you in Toronto
          </p>
        </header>

        {/* Search Form */}
        <div className="max-w-4xl mx-auto mb-8">
          <SearchForm 
            eventTypes={eventTypes}
            onSearch={handleSearch}
            loading={loading}
          />
        </div>

        {/* User Location Display */}
        {userLocation && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <span className="font-medium text-gray-900">📍 Your Location:</span> <span className="text-gray-600">{userLocation.display_name}</span>
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-4xl mx-auto mb-6">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <p className="font-semibold">Error:</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Results Count */}
        {totalCount > 0 && (
          <div className="max-w-4xl mx-auto mb-6">
            <p className="text-lg font-semibold text-gray-900">
              {totalCount} event{totalCount !== 1 ? 's' : ''} found
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="max-w-4xl mx-auto text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-gray-900"></div>
            <p className="mt-6 text-gray-600 text-base">Searching for events...</p>
          </div>
        )}

        {/* Events Grid */}
        {!loading && events.length > 0 && (
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {events.map((event) => (
                <EventCard key={event.id || event.name} event={event} onSelect={setSelectedEvent} />
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {!loading && events.length === 0 && totalCount === 0 && userLocation && (
          <div className="max-w-4xl mx-auto text-center py-16">
            <p className="text-xl text-gray-600 mb-2">
              No events found
            </p>
            <p className="text-base text-gray-500">
              Try adjusting your search parameters or increasing the distance.
            </p>
          </div>
        )}

        {selectedEvent && (
          <EventDetailsModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
          />
        )}
      </div>
    </div>
  )
}

export default App

