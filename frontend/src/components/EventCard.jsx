import { getCategoryArray, getCategoryImage } from '../utils/categoryImages'

function EventCard({ event, onSelect }) {
  const hasCoordinates = event.latitude !== undefined && event.latitude !== null && event.longitude !== undefined && event.longitude !== null
  const mapUrl = hasCoordinates ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.latitude},${event.longitude}`)}` : null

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

  const formatPrice = () => {
    if (event.free_event) {
      return <span className="text-green-600 font-semibold">Free</span>
    }
    
    const prices = []
    if (event.price_adult) prices.push(`$${event.price_adult}`)
    if (event.price_child) prices.push(`Child: $${event.price_child}`)
    if (event.price_senior) prices.push(`Senior: $${event.price_senior}`)
    if (event.price_youth) prices.push(`Youth: $${event.price_youth}`)
    if (event.price_student) prices.push(`Student: $${event.price_student}`)
    
    if (prices.length > 0) {
      return <span className="text-gray-900 font-medium">{prices[0]}</span>
    }
    
    if (event.cost_notes) {
      return <span className="text-gray-700">{event.cost_notes}</span>
    }
    
    return <span className="text-gray-500">Price varies</span>
  }

  const getCategoryDisplay = () => {
    const categories = getCategoryArray(event.category)
    if (categories.length === 0) return 'Event'
    return categories.join(', ')
  }

  const handleKeyDown = (e) => {
    if (!onSelect) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(event)
    }
  }

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(event)
    }
  }

  return (
    <div
      className="bg-white rounded-xl shadow-sm hover:shadow-lg border border-gray-200 transition-all duration-300 overflow-hidden hover:border-gray-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
    >
      {/* Event Image */}
      {(() => {
        const imageUrl = event.image_url || 
          (event.event_image && Array.isArray(event.event_image) && event.event_image.length > 0 && event.event_image[0]?.bin_id
            ? `https://secure.toronto.ca/webapps/CC/fileAPI/edc_eventcal/${event.event_image[0].bin_id}`
            : null) || getCategoryImage(event.category);
        
        return imageUrl ? (
          <div className="w-full h-64 bg-gray-100 overflow-hidden relative group">
            <img
              src={imageUrl}
              alt={event.event_image?.[0]?.fields?.alt || event.name || 'Event'}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                // Hide image and show placeholder on error
                e.target.style.display = 'none'
                const placeholder = e.target.parentElement.querySelector('.image-placeholder')
                if (placeholder) placeholder.style.display = 'flex'
              }}
              loading="lazy"
            />
            <div className="image-placeholder w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center absolute inset-0" style={{display: 'none'}}>
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        );
      })()}

      <div className="p-5">
        {/* Event Name */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {event.name || event.short_name || 'Untitled Event'}
        </h3>

        {/* Category */}
        <div className="mb-3">
          <span className="inline-block bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md">
            {getCategoryDisplay()}
          </span>
        </div>

        {/* Description */}
        {event.short_description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
            {event.short_description}
          </p>
        )}

        {/* Distance */}
        <div className="mb-3 flex items-center text-sm">
          <svg className="w-4 h-4 mr-1.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="font-medium text-gray-900">{event.distance_km} km away</span>
        </div>

        {/* Location */}
        {event.location_address && (
          <div className="mb-3 flex items-start text-sm text-gray-600">
            <svg className="w-4 h-4 mr-1.5 mt-0.5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="line-clamp-2 text-gray-700">
              {event.location_name && <span className="font-medium">{event.location_name}: </span>}
              {event.location_address}
            </span>
          </div>
        )}

        {mapUrl && (
          <div className="mb-3">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
              aria-label="View location on Google Maps"
              onClick={(e) => e.stopPropagation()}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10l-2 6l6-2l6-6l-4-4l-6 6z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 5l3 3" />
              </svg>
              View on Google Maps
            </a>
          </div>
        )}

        {/* Dates */}
        <div className="mb-3 text-sm text-gray-600">
          <div className="flex items-center mb-1">
            <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-gray-700">{formatDate(event.start_date)}</span>
            {event.end_date && event.end_date !== event.start_date && (
              <span className="mx-1 text-gray-400">–</span>
            )}
            {event.end_date && event.end_date !== event.start_date && (
              <span className="text-gray-700">{formatDate(event.end_date)}</span>
            )}
          </div>
        </div>

        {/* Price */}
        <div className="mb-4 text-sm">
          <span className="text-gray-700">Cost: </span>
          {formatPrice()}
        </div>

        {/* Contact Info */}
        {(event.website || event.email || event.telephone) && (
          <div className="border-t border-gray-200 pt-3 space-y-2">
            {event.website && (
              <a
                href={event.website}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-gray-700 hover:text-gray-900 underline truncate transition-colors"
              >
                Visit Website
              </a>
            )}
            {event.email && (
              <a
                href={`mailto:${event.email}`}
                className="block text-sm text-gray-600 hover:text-gray-900 truncate transition-colors"
              >
                {event.email}
              </a>
            )}
            {event.telephone && (
              <a
                href={`tel:${event.telephone}`}
                className="block text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                {event.telephone}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default EventCard

