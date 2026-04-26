from flask import Flask, render_template, request, jsonify
import requests
import os

app = Flask(__name__)

# Replace with your actual OpenWeatherMap API key
API_KEY =os.getenv("OPENWEATHER_API_KEY")
BASE_URL = "https://api.openweathermap.org/data/2.5"

def get_weather(city):
    """Fetch current weather data for a city."""
    url = f"{BASE_URL}/weather"
    params = {
        "q": city,
        "appid": API_KEY,
        "units": "metric"
    }
    response = requests.get(url, params=params)
    return response.json()

def get_forecast(city):
    """Fetch 5-day forecast data for a city."""
    url = f"{BASE_URL}/forecast"
    params = {
        "q": city,
        "appid": API_KEY,
        "units": "metric",
        "cnt": 40
    }
    response = requests.get(url, params=params)
    return response.json()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/weather", methods=["GET"])
def weather():
    city = request.args.get("city", "London")
    weather_data = get_weather(city)
    
    if weather_data.get("cod") != 200:
        return jsonify({"error": weather_data.get("message", "City not found")}), 404
    
    result = {
        "city": weather_data["name"],
        "country": weather_data["sys"]["country"],
        "temp": round(weather_data["main"]["temp"]),
        "feels_like": round(weather_data["main"]["feels_like"]),
        "humidity": weather_data["main"]["humidity"],
        "wind_speed": round(weather_data["wind"]["speed"] * 3.6),  # m/s to km/h
        "description": weather_data["weather"][0]["description"].title(),
        "icon": weather_data["weather"][0]["icon"],
        "condition": weather_data["weather"][0]["main"],
        "visibility": weather_data.get("visibility", 0) // 1000,
        "pressure": weather_data["main"]["pressure"],
        "sunrise": weather_data["sys"]["sunrise"],
        "sunset": weather_data["sys"]["sunset"],
        "temp_min": round(weather_data["main"]["temp_min"]),
        "temp_max": round(weather_data["main"]["temp_max"]),
        "clouds": weather_data["clouds"]["all"],
    }
    
    return jsonify(result)

@app.route("/api/forecast", methods=["GET"])
def forecast():
    city = request.args.get("city", "London")
    forecast_data = get_forecast(city)
    
    if forecast_data.get("cod") != "200":
        return jsonify({"error": forecast_data.get("message", "City not found")}), 404
    
    # Group by day and get one entry per day
    daily = {}
    for item in forecast_data["list"]:
        date = item["dt_txt"].split(" ")[0]
        if date not in daily:
            daily[date] = {
                "date": date,
                "temp_max": item["main"]["temp_max"],
                "temp_min": item["main"]["temp_min"],
                "description": item["weather"][0]["description"].title(),
                "icon": item["weather"][0]["icon"],
                "condition": item["weather"][0]["main"],
                "humidity": item["main"]["humidity"],
                "wind_speed": round(item["wind"]["speed"] * 3.6),
            }
        else:
            daily[date]["temp_max"] = max(daily[date]["temp_max"], item["main"]["temp_max"])
            daily[date]["temp_min"] = min(daily[date]["temp_min"], item["main"]["temp_min"])
    
    result = list(daily.values())[:6]  # Next 6 days
    for r in result:
        r["temp_max"] = round(r["temp_max"])
        r["temp_min"] = round(r["temp_min"])
    
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
