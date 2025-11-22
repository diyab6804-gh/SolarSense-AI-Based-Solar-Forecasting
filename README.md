# SolarSense - AI-Based Solar Forecasting & Optimization

A full-stack web application for predicting solar energy output using machine learning and providing optimization suggestions.

## 🎯 Features

- **Weather Data Input**: Auto-fetch from Open-Meteo API or manual entry
- **ML-Based Predictions**: Next hour and 24-hour solar output forecasts
- **Interactive Graphs**: Visualize predicted vs actual output using Chart.js
- **Optimization Suggestions**: Rule-based energy usage recommendations
- **Modern UI**: Built with React and TailwindCSS

## 📂 Project Structure

```
solarsense/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── model.py             # ML model training and prediction
│   ├── preprocess.py         # Data preprocessing
│   ├── requirements.txt     # Python dependencies
│   ├── model.pkl            # Trained model (generated after training)
│   └── data/
│       └── solar_sample.csv  # Sample training data
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── App.jsx          # Main app component
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json         # Node dependencies
│   └── vite.config.js       # Vite configuration
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Python 3.8+ 
- Node.js 16+ and npm
- pip (Python package manager)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - **Windows**: `venv\Scripts\activate`
   - **Linux/Mac**: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Train the model (this will create `model.pkl`):
```bash
python -c "from model import SolarModel; m = SolarModel(); m.train()"
```

Or start the server and use the `/train` endpoint:
```bash
python main.py
```

Then visit `http://localhost:8000/train` or use:
```bash
curl -X POST http://localhost:8000/train
```

6. Start the FastAPI server:
```bash
python main.py
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📡 API Endpoints

### `POST /train`
Train the solar forecasting model using sample data.

**Response:**
```json
{
  "message": "Model trained successfully",
  "model_path": "model.pkl"
}
```

### `POST /predict`
Predict solar energy output based on weather data.

**Request Body (City Name):**
```json
{
  "city_name": "London"
}
```

**Request Body (Manual Entry):**
```json
{
  "temperature": 25.5,
  "humidity": 65.0,
  "cloud_cover": 20.0,
  "irradiance": 750.0,
  "wind_speed": 8.5
}
```

**Response:**
```json
{
  "hourly_prediction": 3.5,
  "daily_curve": [3.3, 3.8, 4.1, ...],
  "preprocessed_data": {
    "temperature": 25.5,
    "humidity": 65.0,
    ...
  },
  "optimization_suggestions": [
    "High output expected between 11:00 - 14:00 → Charge battery during these hours.",
    ...
  ]
}
```

## 🧠 Model Details

- **Algorithm**: Random Forest Regressor
- **Features**: Temperature, Humidity, Cloud Cover, Irradiance, Wind Speed
- **Output**: Solar energy output in kWh
- **Training Data**: 50 samples in `solar_sample.csv`

## 🎨 Frontend Components

- **WeatherInput**: Form for city name or manual weather entry
- **PredictionCard**: Displays next hour prediction and preprocessed data
- **ForecastGraph**: 24-hour forecast visualization with Chart.js
- **OptimizationBox**: Shows energy optimization suggestions

## 🔧 Technologies Used

### Backend
- FastAPI - Web framework
- scikit-learn - Machine learning
- pandas - Data processing
- httpx - HTTP client for Open-Meteo API

### Frontend
- React - UI framework
- TailwindCSS - Styling
- Chart.js - Data visualization
- Vite - Build tool

## 📝 Notes

- The model uses a simple Random Forest for demonstration purposes
- Open-Meteo API is free and requires no API key
- The "actual" output curve in the graph is simulated for demo purposes
- All predictions are based on weather conditions and historical patterns

## 🐛 Troubleshooting

1. **Model not found error**: Make sure to train the model first using `/train` endpoint
2. **CORS errors**: Ensure backend is running on port 8000 and frontend on port 3000
3. **City not found**: Try using major city names (e.g., "London", "New York", "Tokyo")

## 📄 License

Built for AI + Sustainability Project Demo

