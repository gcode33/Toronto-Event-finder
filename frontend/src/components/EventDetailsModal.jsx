import { useEffect } from 'react'
import { getCategoryImage } from '../utils/categoryImages'

function EventDetailsModal({ event, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!event) return null

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  const hasCoordinates = event.latitude !== undefined && event.latitude !== null && event.longitude !== undefined && event.longitude !== null
  const mapUrl = hasCoordinates ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.latitude},${event.longitude}`)}` : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      ></div>

      <div className="relative z-10 w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          aria-label="Close details"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {(() => {
          const imageUrl = event.image_url || 
            (event.event_image && Array.isArray(event.event_image) && event.event_image.length > 0 && event.event_image[0]?.bin_id
              ? `https://secure.toronto.ca/webapps/CC/fileAPI/edc_eventcal/${event.event_image[0].bin_id}`
              : null) || getCategoryImage(event.category)

          return imageUrl ? (
            <div className="w-full h-72 bg-gray-100 overflow-hidden">
              <img
                src={imageUrl}
                alt={event.event_image?.[0]?.fields?.alt || event.name || 'Event'}
                className="w-full h-full object-cover"
              />
            </div>
          ) : null
        })()}

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{event.name || event.short_name || 'Untitled Event'}</h2>
            {event.category && (
              <div className="inline-block bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-md">
                {Array.isArray(event.category) ? event.category.join(', ') : event.category}
              </div>
            )}
          </div>

          {event.description && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">About this event</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{event.description}</p>
            </div>
          )}

          {event.location_address && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">Location</h3>
              <p className="text-gray-700">
                {event.location_name && <span className="font-medium">{event.location_name}: </span>}
                {event.location_address}
              </p>
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10l-2 6l6-2l6-6l-4-4l-6 6z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 5l3 3" />
                  </svg>
                  View on Google Maps
                </a>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Dates</h3>
              <p className="text-gray-700">{formatDate(event.start_date)}</p>
              {event.end_date && event.end_date !== event.start_date && (
                <p className="text-gray-700">to {formatDate(event.end_date)}</p>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900">Distance</h3>
              <p className="text-gray-700">{event.distance_km} km away</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900">Cost</h3>
            {event.free_event ? (
              <p className="text-green-600 font-semibold">Free</p>
            ) : (
              <div className="space-y-1 text-gray-700">
                {event.price_adult && <p>Adult: ${event.price_adult}</p>}
                {event.price_child && <p>Child: ${event.price_child}</p>}
                {event.price_senior && <p>Senior: ${event.price_senior}</p>}
                {event.price_youth && <p>Youth: ${event.price_youth}</p>}
                {event.price_student && <p>Student: ${event.price_student}</p>}
                {event.cost_notes && <p>{event.cost_notes}</p>}
              </div>
            )}
          </div>

          {(event.website || event.email || event.telephone) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Contact</h3>
              <div className="space-y-2 text-gray-700">
                {event.website && (
                  <a
                    href={event.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 hover:text-blue-800 underline"
                  >
                    Visit Website
                  </a>
                )}
                {event.email && (
                  <a
                    href={`mailto:${event.email}`}
                    className="block hover:text-gray-900"
                  >
                    {event.email}
                  </a>
                )}
                {event.telephone && (
                  <a
                    href={`tel:${event.telephone}`}
                    className="block hover:text-gray-900"
                  >
                    {event.telephone}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventDetailsModal

