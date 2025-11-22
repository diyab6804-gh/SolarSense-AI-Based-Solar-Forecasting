import { useState } from 'react'

function WeatherInput({ onSubmit, loading }) {
  const [inputMode, setInputMode] = useState('city') // 'city' or 'manual'
  const [formData, setFormData] = useState({
    city_name: '',
    temperature: '',
    humidity: '',
    cloud_cover: '',
    irradiance: '',
    wind_speed: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const submitData = {}
    if (inputMode === 'city') {
      if (!formData.city_name.trim()) {
        alert('Please enter a city name')
        return
      }
      submitData.city_name = formData.city_name.trim()
    } else {
      // Manual mode - validate all fields
      const requiredFields = ['temperature', 'humidity', 'cloud_cover', 'irradiance', 'wind_speed']
      for (const field of requiredFields) {
        if (!formData[field] || formData[field] === '') {
          alert(`Please fill in all fields. Missing: ${field}`)
          return
        }
      }
      submitData.temperature = parseFloat(formData.temperature)
      submitData.humidity = parseFloat(formData.humidity)
      submitData.cloud_cover = parseFloat(formData.cloud_cover)
      submitData.irradiance = parseFloat(formData.irradiance)
      submitData.wind_speed = parseFloat(formData.wind_speed)
    }

    onSubmit(submitData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Input Mode Toggle */}
      <div className="flex gap-4 mb-4">
        <button
          type="button"
          onClick={() => setInputMode('city')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            inputMode === 'city'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Auto Fetch (City Name)
        </button>
        <button
          type="button"
          onClick={() => setInputMode('manual')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            inputMode === 'manual'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Manual Entry
        </button>
      </div>

      {inputMode === 'city' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            City Name
          </label>
          <input
            type="text"
            name="city_name"
            value={formData.city_name}
            onChange={handleChange}
            placeholder="e.g., London, New York, Tokyo"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <p className="mt-2 text-sm text-gray-500">
            Weather data will be automatically fetched from Open-Meteo API
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temperature (°C)
            </label>
            <input
              type="number"
              name="temperature"
              value={formData.temperature}
              onChange={handleChange}
              placeholder="e.g., 25.5"
              step="0.1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Humidity (%)
            </label>
            <input
              type="number"
              name="humidity"
              value={formData.humidity}
              onChange={handleChange}
              placeholder="e.g., 65.0"
              step="0.1"
              min="0"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cloud Cover (%)
            </label>
            <input
              type="number"
              name="cloud_cover"
              value={formData.cloud_cover}
              onChange={handleChange}
              placeholder="e.g., 20.0"
              step="0.1"
              min="0"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Irradiance (W/m²)
            </label>
            <input
              type="number"
              name="irradiance"
              value={formData.irradiance}
              onChange={handleChange}
              placeholder="e.g., 750.0"
              step="0.1"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Wind Speed (m/s)
            </label>
            <input
              type="number"
              name="wind_speed"
              value={formData.wind_speed}
              onChange={handleChange}
              placeholder="e.g., 8.5"
              step="0.1"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full md:w-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Predicting...' : 'Predict Solar Output'}
      </button>
    </form>
  )
}

export default WeatherInput

