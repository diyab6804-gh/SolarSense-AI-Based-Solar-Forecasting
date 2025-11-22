function OptimizationBox({ suggestions }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        ⭐ Optimization Suggestions
      </h2>
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg"
          >
            <span className="text-green-600 text-xl mt-1">💡</span>
            <p className="text-gray-700 flex-1">{suggestion}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OptimizationBox

