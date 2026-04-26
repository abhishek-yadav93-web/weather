# 🌤️Weather App

A beautiful Flask weather app powered by OpenWeatherMap API.

## Setup

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Get your API key
1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Copy your API key from the dashboard

### 3. Add your API key
Open `app.py` and replace:
```python
API_KEY = "your_openweathermap_api_key_here"
```
with your actual key.

### 4. Run the app
```bash
python app.py
```

Visit http://localhost:5000 in your browser.

## Features
- 🌡️ Current temperature, feels like, high/low
- 💧 Humidity, wind speed, visibility, pressure
- 🌅 Animated sunrise/sunset arc
- ☁️ Cloud cover & humidity progress bars  
- 📅 6-day forecast
- 🔍 Search any city worldwide
- ✨ Stunning dark atmospheric UI with animated background

## Project Structure
```
weather_app/
├── main.py               # Flask backend
├── requirements.txt
├── templates/
│   └── index.html       # Main HTML template
└── static/
    ├── css/
    │   └── style.css    # Styling
    └── js/
        └── app.js       # Frontend logic
```
