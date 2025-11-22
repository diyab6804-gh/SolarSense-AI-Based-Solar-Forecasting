from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import uvicorn
from model import SolarModel
from preprocess import DataPreprocessor
import httpx

app = FastAPI(title="SolarSense API", version="1.0.0")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model and preprocessor
model = SolarModel()
preprocessor = DataPreprocessor()

class WeatherInput(BaseModel):
    city_name: Optional[str] = None
    temperature: Optional[float] = Field(None, ge=-50, le=60)
    humidity: Optional[float] = Field(None, ge=0, le=100)
    cloud_cover: Optional[float] = Field(None, ge=0, le=100)
    irradiance: Optional[float] = Field(None, ge=0, le=1500)
    wind_speed: Optional[float] = Field(None, ge=0, le=100)

class PredictionResponse(BaseModel):
    hourly_prediction: float
    daily_curve: List[float]
    preprocessed_data: dict
    optimization_suggestions: List[str]

@app.get("/")
async def root():
    return {"message": "SolarSense API is running"}

@app.post("/train")
async def train_model():
    """Train the solar forecasting model using sample data"""
    try:
        model.train()
        return {"message": "Model trained successfully", "model_path": "model.pkl"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")

async def fetch_weather_from_api(city_name: str) -> dict:
    """Fetch weather data from Open-Meteo API"""
    try:
        # First, get coordinates from city name (using Open-Meteo geocoding)
        async with httpx.AsyncClient() as client:
            # Geocoding API to get coordinates
            geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city_name}&count=1"
            geo_response = await client.get(geo_url, timeout=10.0)
            geo_data = geo_response.json()
            
            if not geo_data.get("results"):
                raise ValueError(f"City '{city_name}' not found")
            
            location = geo_data["results"][0]
            latitude = location["latitude"]
            longitude = location["longitude"]
            
            # Fetch current weather
            weather_url = (
                f"https://api.open-meteo.com/v1/forecast?"
                f"latitude={latitude}&longitude={longitude}&"
                f"current=temperature_2m,relative_humidity_2m,cloud_cover,wind_speed_10m&"
                f"hourly=solar_radiation"
            )
            weather_response = await client.get(weather_url, timeout=10.0)
            weather_data = weather_response.json()
            
            current = weather_data.get("current", {})
            hourly = weather_data.get("hourly", {})
            
            # Get current solar radiation (irradiance)
            solar_rad = hourly.get("solar_radiation", [0])
            current_irradiance = solar_rad[0] if solar_rad else 0
            
            return {
                "temperature": current.get("temperature_2m", 20),
                "humidity": current.get("relative_humidity_2m", 50),
                "cloud_cover": current.get("cloud_cover", 0),
                "irradiance": current_irradiance,
                "wind_speed": current.get("wind_speed_10m", 5)
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch weather: {str(e)}")

@app.post("/predict", response_model=PredictionResponse)
async def predict_solar_output(weather: WeatherInput):
    """Predict solar energy output based on weather data"""
    try:
        # Fetch weather if city name is provided
        weather_data = {}
        if weather.city_name:
            fetched_weather = await fetch_weather_from_api(weather.city_name)
            weather_data = fetched_weather
        else:
            # Use manual input
            if not all([weather.temperature is not None, weather.humidity is not None,
                       weather.cloud_cover is not None, weather.irradiance is not None,
                       weather.wind_speed is not None]):
                raise HTTPException(
                    status_code=400,
                    detail="Either provide city_name or all manual weather fields"
                )
            weather_data = {
                "temperature": weather.temperature,
                "humidity": weather.humidity,
                "cloud_cover": weather.cloud_cover,
                "irradiance": weather.irradiance,
                "wind_speed": weather.wind_speed
            }
        
        # Preprocess data
        preprocessed = preprocessor.preprocess(weather_data)
        
        # Make predictions
        hourly_pred = model.predict_next_hour(preprocessed)
        daily_curve = model.predict_24_hours(preprocessed)
        
        # Generate optimization suggestions
        suggestions = generate_optimization_suggestions(hourly_pred, daily_curve)
        
        return PredictionResponse(
            hourly_prediction=round(hourly_pred, 2),
            daily_curve=[round(x, 2) for x in daily_curve],
            preprocessed_data=preprocessed,
            optimization_suggestions=suggestions
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

def generate_optimization_suggestions(hourly_pred: float, daily_curve: List[float]) -> List[str]:
    """Generate rule-based optimization suggestions"""
    suggestions = []
    
    # Find peak hours (hours with highest predicted output)
    max_output = max(daily_curve)
    peak_hours = [i for i, val in enumerate(daily_curve) if val >= max_output * 0.9]
    
    if peak_hours:
        start_hour = peak_hours[0]
        end_hour = peak_hours[-1]
        suggestions.append(
            f"High output expected between {start_hour}:00 - {end_hour}:00 → Charge battery during these hours."
        )
    
    # Check for low generation days
    avg_output = sum(daily_curve) / len(daily_curve)
    if avg_output < 2.0:
        suggestions.append(
            "Tomorrow low generation expected → Reduce evening loads and conserve energy."
        )
    
    # Check next hour prediction
    if hourly_pred > 4.0:
        suggestions.append(
            "High immediate output predicted → Consider charging devices now."
        )
    elif hourly_pred < 1.0:
        suggestions.append(
            "Low immediate output → Delay non-essential energy consumption."
        )
    
    # Find best hours for heavy appliances
    if len(daily_curve) >= 12:
        top_hours = sorted(range(len(daily_curve)), key=lambda i: daily_curve[i], reverse=True)[:3]
        top_hours_str = ", ".join([f"{h}:00" for h in top_hours])
        suggestions.append(
            f"Shift heavy appliances to predicted high-sunlight hours: {top_hours_str}."
        )
    
    if not suggestions:
        suggestions.append("Monitor solar output and adjust usage patterns accordingly.")
    
    return suggestions

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

