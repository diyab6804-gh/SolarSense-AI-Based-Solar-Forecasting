function PredictionCard({ data }) {
  const { hourly_prediction, preprocessed_data } = data

  // Extract original (non-normalized) values for display
  const displayData = {
    temperature: preprocessed_data.temperature?.toFixed(2) || 'N/A',
    humidity: preprocessed_data.humidity?.toFixed(2) || 'N/A',
    cloud_cover: preprocessed_data.cloud_cover?.toFixed(2) || 'N/A',
    irradiance: preprocessed_data.irradiance?.toFixed(2) || 'N/A',
    wind_speed: preprocessed_data.wind_speed?.toFixed(2) || 'N/A',
  }

  return (
    <div className="space-y-6">
      {/* Next Hour Prediction */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg p-6 text-white">
        <h3 className="text-lg font-semibold mb-2">Next Hour Prediction</h3>
        <p className="text-4xl font-bold">{hourly_prediction} kWh</p>
        <p className="text-sm mt-2 opacity-90">Expected solar energy output</p>
      </div>

      {/* Preprocessed Data Table */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          Preprocessed Weather Data
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Parameter
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Value
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Unit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-4 py-3 text-sm text-gray-700">Temperature</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {displayData.temperature}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">°C</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm text-gray-700">Humidity</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {displayData.humidity}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm text-gray-700">Cloud Cover</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {displayData.cloud_cover}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm text-gray-700">Irradiance</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {displayData.irradiance}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">W/m²</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm text-gray-700">Wind Speed</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {displayData.wind_speed}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">m/s</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default PredictionCard

