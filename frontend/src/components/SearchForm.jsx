import { useState } from 'react'

function SearchForm({ eventTypes, onSearch, loading }) {
  const [address, setAddress] = useState('')
  const [eventType, setEventType] = useState('')
  const [maxDistance, setMaxDistance] = useState(25)
  const [freeOnly, setFreeOnly] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!address.trim()) {
      alert('Please enter an address')
      return
    }
    
    onSearch({
      address: address.trim(),
      eventType: eventType || null,
      maxDistance,
      freeOnly,
      startDate: startDate || null,
      endDate: endDate || null
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Address Input */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Your Address *
          </label>
          <input
            type="text"
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g., 123 Main St, Toronto, ON"
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition text-gray-900 placeholder-gray-400 hover:border-gray-400"
            required
            disabled={loading}
          />
        </div>

        {/* Event Type Selection */}
        <div>
          <label htmlFor="eventType" className="block text-sm font-medium text-gray-700 mb-2">
            Event Type (Optional)
          </label>
          <select
            id="eventType"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition text-gray-900 hover:border-gray-400"
            disabled={loading}
          >
            <option value="">All Event Types</option>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Distance Slider */}
        <div>
          <label htmlFor="distance" className="block text-sm font-medium text-gray-700 mb-2">
            Maximum Distance: <span className="text-gray-900 font-semibold">{maxDistance} km</span>
          </label>
          <input
            type="range"
            id="distance"
            min="1"
            max="100"
            value={maxDistance}
            onChange={(e) => setMaxDistance(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
            disabled={loading}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1 km</span>
            <span>50 km</span>
            <span>100 km</span>
          </div>
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Dates (Optional)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-xs text-gray-500 mb-1">From</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition text-gray-900"
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-xs text-gray-500 mb-1">To</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || undefined}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition text-gray-900"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Cost Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cost Filter
          </label>
          <div className="flex gap-6 flex-wrap">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="costFilter"
                value="all"
                checked={freeOnly === null}
                onChange={() => setFreeOnly(null)}
                className="mr-2 accent-black"
                disabled={loading}
              />
              <span className="text-gray-700">All Events</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="costFilter"
                value="free"
                checked={freeOnly === true}
                onChange={() => setFreeOnly(true)}
                className="mr-2 accent-black"
                disabled={loading}
              />
              <span className="text-gray-700">Free Only</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="costFilter"
                value="paid"
                checked={freeOnly === false}
                onChange={() => setFreeOnly(false)}
                className="mr-2 accent-black"
                disabled={loading}
              />
              <span className="text-gray-700">Paid Only</span>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !address.trim()}
          className="w-full bg-black text-white py-3 px-6 rounded-lg font-semibold text-base hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Searching...
            </span>
          ) : (
            'Search Events'
          )}
        </button>
      </form>
    </div>
  )
}

export default SearchForm

