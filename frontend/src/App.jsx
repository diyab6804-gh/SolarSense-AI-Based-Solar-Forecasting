import { useState } from 'react'
import WeatherInput from './components/WeatherInput'
import PredictionCard from './components/PredictionCard'
import ForecastGraph from './components/ForecastGraph'
import OptimizationBox from './components/OptimizationBox'

function App() {
  const [predictionData, setPredictionData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handlePrediction = async (data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Prediction failed')
      }

      const result = await response.json()
      setPredictionData(result)
    } catch (err) {
      setError(err.message)
      setPredictionData(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            ☀️ SolarSense
          </h1>
          <p className="text-lg text-gray-600">
            AI-Based Solar Forecasting & Optimization
          </p>
        </header>

        {/* Section 1: Weather Input Form */}
        <section className="mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              ⭐ Weather Input
            </h2>
            <WeatherInput
              onSubmit={handlePrediction}
              loading={loading}
            />
            {error && (
              <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Prediction Results */}
        {predictionData && (
          <section className="mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                ⭐ Prediction Results
              </h2>
              <PredictionCard data={predictionData} />
            </div>
          </section>
        )}

        {/* Section 3: Forecast Graph */}
        {predictionData && (
          <section className="mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                24-Hour Forecast
              </h2>
              <ForecastGraph data={predictionData} />
            </div>
          </section>
        )}

        {/* Section 4: Optimization Suggestions */}
        {predictionData && (
          <section className="mb-8">
            <OptimizationBox suggestions={predictionData.optimization_suggestions} />
          </section>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 py-6 text-gray-600">
          <p>Built for AI + Sustainability Project Demo</p>
        </footer>
      </div>
    </div>
  )
}

export default App

