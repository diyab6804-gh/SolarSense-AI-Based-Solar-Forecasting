@echo off
echo Starting SolarSense Backend...
cd backend
python -m venv venv 2>nul
call venv\Scripts\activate
pip install -r requirements.txt -q
echo Training model...
python -c "from model import SolarModel; m = SolarModel(); m.train()"
echo Starting FastAPI server...
python main.py

