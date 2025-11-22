import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function ForecastGraph({ data }) {
  const { daily_curve } = data

  // Generate hours labels (0-23)
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)

  // Create a mock "actual" curve for comparison (slightly varied from predicted)
  const actualCurve = daily_curve.map((val) => {
    // Add some random variation (±10%) to simulate actual vs predicted
    const variation = (Math.random() - 0.5) * 0.2
    return Math.max(0, val * (1 + variation))
  })

  const chartData = {
    labels: hours,
    datasets: [
      {
        label: 'Predicted Output',
        data: daily_curve,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: 'Actual Output (Demo)',
        data: actualCurve,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: false,
        tension: 0.4,
        borderDash: [5, 5],
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: '24-Hour Solar Energy Forecast (kWh)',
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} kWh`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Solar Output (kWh)',
        },
        ticks: {
          callback: function (value) {
            return value.toFixed(1) + ' kWh'
          },
        },
      },
      x: {
        title: {
          display: true,
          text: 'Hour of Day',
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  }

  return (
    <div className="w-full" style={{ height: '400px' }}>
      <Line data={chartData} options={options} />
      <p className="mt-4 text-sm text-gray-600 italic">
        * Actual output curve is simulated for demonstration purposes
      </p>
    </div>
  )
}

export default ForecastGraph

