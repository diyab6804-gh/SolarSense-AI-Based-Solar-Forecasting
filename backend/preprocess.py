import numpy as np
from typing import Dict

class DataPreprocessor:
    """Preprocess weather data for model input"""
    
    def __init__(self):
        # Normalization parameters (based on typical ranges)
        self.feature_ranges = {
            "temperature": (-10, 40),  # Celsius
            "humidity": (0, 100),       # Percentage
            "cloud_cover": (0, 100),    # Percentage
            "irradiance": (0, 1000),    # W/m²
            "wind_speed": (0, 30)       # m/s
        }
    
    def normalize(self, value: float, min_val: float, max_val: float) -> float:
        """Normalize value to [0, 1] range"""
        if max_val == min_val:
            return 0.5
        return (value - min_val) / (max_val - min_val)
    
    def preprocess(self, weather_data: Dict[str, float]) -> Dict[str, float]:
        """
        Preprocess and normalize weather data
        
        Args:
            weather_data: Dictionary with keys: temperature, humidity, cloud_cover, irradiance, wind_speed
        
        Returns:
            Dictionary with normalized values and original values
        """
        # Validate inputs
        required_keys = ["temperature", "humidity", "cloud_cover", "irradiance", "wind_speed"]
        for key in required_keys:
            if key not in weather_data:
                raise ValueError(f"Missing required field: {key}")
        
        # Normalize features
        normalized = {}
        original = {}
        
        for key in required_keys:
            value = weather_data[key]
            min_val, max_val = self.feature_ranges[key]
            
            # Clamp values to valid range
            clamped_value = max(min_val, min(max_val, value))
            
            original[key] = clamped_value
            normalized[f"{key}_normalized"] = self.normalize(clamped_value, min_val, max_val)
        
        # Add some derived features
        normalized["solar_potential"] = (
            normalized["irradiance_normalized"] * 
            (1 - normalized["cloud_cover_normalized"] * 0.5)
        )
        
        # Return both normalized and original for display
        return {
            **original,
            **normalized,
            "solar_potential": normalized["solar_potential"]
        }

