# 31 - Weather Dashboard

A weather dashboard that shows current conditions and a multi-day forecast for any city, powered by the free **Open-Meteo** geocoding and forecast APIs. No API key is required.

## Features
- Search for any city by name
- Current weather: temperature, description/icon, humidity, wind, and "feels like"
- Multi-day forecast with dates, high/low temperatures, and conditions
- Loading, empty, and network/error states
- Responsive layout for mobile and desktop
- No API key or paid service required

## Run Instructions
1. Open the project folder.
2. Open `index.html` in any modern browser.
3. Type a city name (e.g. "London", "Tokyo", "New York") and press Search or Enter.
4. No build step or server is required.

## Files
- `index.html` — markup
- `style.css` — styles (responsive)
- `script.js` — Open-Meteo API calls and UI rendering
- `README.md` — this file

## API Notes
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Both are free and require no API key.
- If the network is unavailable, a helpful error message is shown instead of a blank screen.

## Limitations
- Results depend on the Open-Meteo service being reachable. If it is down or your network is offline, the error state is displayed.
- This is a client-side demo; no city data is saved permanently.