import pickle
import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

class SolarModel:
    """Solar energy forecasting model using Random Forest"""
    
    def __init__(self, model_path: str = None):
        # Use absolute path based on this file's location
        if model_path is None:
            base_dir = os.path.dirname(os.path.abspath(__file__))
            model_path = os.path.join(base_dir, "model.pkl")
        self.model_path = model_path
        self.model = None
        self.feature_names = [
            "temperature_normalized",
            "humidity_normalized",
            "cloud_cover_normalized",
            "irradiance_normalized",
            "wind_speed_normalized",
            "solar_potential"
        ]
    
    def load_model(self):
        """Load trained model from file"""
        if os.path.exists(self.model_path):
            with open(self.model_path, "rb") as f:
                self.model = pickle.load(f)
            return True
        return False
    
    def train(self, data_path: str = None):
        """Train the model using sample data"""
        # Use absolute path based on this file's location
        if data_path is None:
            base_dir = os.path.dirname(os.path.abspath(__file__))
            data_path = os.path.join(base_dir, "data", "solar_sample.csv")
        
        # Load data
        if not os.path.exists(data_path):
            raise FileNotFoundError(f"Data file not found: {data_path}")
        
        df = pd.read_csv(data_path)
        
        # Prepare features and target
        feature_cols = ["temperature", "humidity", "cloud_cover", "irradiance", "wind_speed"]
        
        # Normalize features
        from preprocess import DataPreprocessor
        preprocessor = DataPreprocessor()
        
        X = []
        y = []
        
        for _, row in df.iterrows():
            weather_data = {
                "temperature": row["temperature"],
                "humidity": row["humidity"],
                "cloud_cover": row["cloud_cover"],
                "irradiance": row["irradiance"],
                "wind_speed": row["wind_speed"]
            }
            
            preprocessed = preprocessor.preprocess(weather_data)
            
            # Extract normalized features
            features = [preprocessed[f"{col}_normalized"] for col in feature_cols]
            features.append(preprocessed["solar_potential"])
            
            X.append(features)
            y.append(row["solar_output"])
        
        X = np.array(X)
        y = np.array(y)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Train model
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        mse = mean_squared_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"Model trained successfully!")
        print(f"MSE: {mse:.4f}, R2 Score: {r2:.4f}")
        
        # Save model
        os.makedirs(os.path.dirname(self.model_path) if os.path.dirname(self.model_path) else ".", exist_ok=True)
        with open(self.model_path, "wb") as f:
            pickle.dump(self.model, f)
        
        return True
    
    def predict_next_hour(self, preprocessed_data: dict) -> float:
        """Predict solar output for next hour"""
        if not self.model:
            if not self.load_model():
                raise ValueError("Model not trained. Please train the model first using /train endpoint.")
        
        # Extract features in correct order
        features = [
            preprocessed_data["temperature_normalized"],
            preprocessed_data["humidity_normalized"],
            preprocessed_data["cloud_cover_normalized"],
            preprocessed_data["irradiance_normalized"],
            preprocessed_data["wind_speed_normalized"],
            preprocessed_data["solar_potential"]
        ]
        
        X = np.array([features])
        prediction = self.model.predict(X)[0]
        
        # Ensure non-negative output
        return max(0, prediction)
    
    def predict_24_hours(self, preprocessed_data: dict) -> list:
        """Predict solar output for next 24 hours with hourly variations"""
        if not self.model:
            if not self.load_model():
                raise ValueError("Model not trained. Please train the model first using /train endpoint.")
        
        base_prediction = self.predict_next_hour(preprocessed_data)
        
        # Generate 24-hour curve with realistic daily pattern
        # Solar output typically peaks around noon
        hours = list(range(24))
        curve = []
        
        for hour in hours:
            # Create hourly variation based on time of day
            # Peak around 12-14 (noon to 2 PM)
            time_factor = self._get_time_factor(hour)
            
            # Add some variation based on weather conditions
            weather_factor = (
                0.8 + 0.4 * preprocessed_data["solar_potential"]
            )
            
            hourly_pred = base_prediction * time_factor * weather_factor
            curve.append(max(0, hourly_pred))
        
        return curve
    
    def _get_time_factor(self, hour: int) -> float:
        """Get time-of-day factor for solar generation (0-1)"""
        # Solar generation pattern: low at night, peaks at noon
        if 6 <= hour <= 18:  # Daytime
            # Peak around 12 (noon)
            distance_from_noon = abs(hour - 12)
            factor = 1.0 - (distance_from_noon / 6.0) * 0.5
            return max(0.3, factor)
        else:  # Nighttime
            return 0.1

