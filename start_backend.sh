#!/bin/bash
echo "Starting SolarSense Backend..."
cd backend
python3 -m venv venv 2>/dev/null
source venv/bin/activate
pip install -r requirements.txt -q
echo "Training model..."
python3 -c "from model import SolarModel; m = SolarModel(); m.train()"
echo "Starting FastAPI server..."
python3 main.py

