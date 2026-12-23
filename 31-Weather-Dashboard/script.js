/* Weather Dashboard logic - uses free Open-Meteo APIs (no API key) */
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const searchHint = document.getElementById('search-hint');

const errorBox = document.getElementById('error-box');
const loadingBox = document.getElementById('loading-box');
const emptyBox = document.getElementById('empty-box');

const currentSection = document.getElementById('current-section');
const forecastSection = document.getElementById('forecast-section');

const currentLocation = document.getElementById('current-location');
const currentTime = document.getElementById('current-time');
const currentTemp = document.getElementById('current-temp');
const currentIcon = document.getElementById('current-icon');
const currentDesc = document.getElementById('current-desc');
const currentHumidity = document.getElementById('current-humidity');
const currentWind = document.getElementById('current-wind');
const currentFeels = document.getElementById('current-feels');

const forecastList = document.getElementById('forecast-list');

let debounceTimer = null;

// Weather code -> { description, icon }
const WEATHER_CODES = {
  0: { desc: 'Clear sky', icon: '☀️' },
  1: { desc: 'Mainly clear', icon: '🌤️' },
  2: { desc: 'Partly cloudy', icon: '⛅' },
  3: { desc: 'Overcast', icon: '☁️' },
  45: { desc: 'Fog', icon: '🌫️' },
  48: { desc: 'Depositing rime fog', icon: '🌫️' },
  51: { desc: 'Light drizzle', icon: '🌧️' },
  53: { desc: 'Moderate drizzle', icon: '🌧️' },
  55: { desc: 'Dense drizzle', icon: '🌧️' },
  56: { desc: 'Light freezing drizzle', icon: '🌧️' },
  57: { desc: 'Dense freezing drizzle', icon: '🌧️' },
  61: { desc: 'Slight rain', icon: '🌧️' },
  63: { desc: 'Moderate rain', icon: '🌧️' },
  65: { desc: 'Heavy rain', icon: '🌧️' },
  66: { desc: 'Light freezing rain', icon: '🌧️' },
  67: { desc: 'Heavy freezing rain', icon: '🌧️' },
  71: { desc: 'Slight snow', icon: '❄️' },
  73: { desc: 'Moderate snow', icon: '❄️' },
  75: { desc: 'Heavy snow', icon: '❄️' },
  77: { desc: 'Snow grains', icon: '❄️' },
  80: { desc: 'Slight rain showers', icon: '🌦️' },
  81: { desc: 'Moderate rain showers', icon: '🌦️' },
  82: { desc: 'Violent rain showers', icon: '🌦️' },
  85: { desc: 'Slight snow showers', icon: '🌨️' },
  86: { desc: 'Heavy snow showers', icon: '🌨️' },
  95: { desc: 'Thunderstorm', icon: '⛈️' },
  96: { desc: 'Thunderstorm with hail', icon: '⛈️' },
  99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' },
};

function weatherForCode(code) {
  return WEATHER_CODES[code] || { desc: 'Unknown', icon: '🌡️' };
}

function hideAllStates() {
  errorBox.classList.add('hidden');
  loadingBox.classList.add('hidden');
  emptyBox.classList.add('hidden');
  currentSection.classList.add('hidden');
  forecastSection.classList.add('hidden');
}

function showError(msg) {
  hideAllStates();
  errorBox.classList.remove('hidden');
  errorBox.textContent = msg;
}

function showLoading() {
  hideAllStates();
  loadingBox.classList.remove('hidden');
}

function showEmpty() {
  hideAllStates();
  emptyBox.classList.remove('hidden');
}

function formatDate(isoDate) {
  const d = new Date(isoDate + 'T00:00:00');
  const opts = { weekday: 'short', month: 'short', day: 'numeric' };
  return d.toLocaleDateString(undefined, opts);
}

function formatTime() {
  return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function renderCurrent(data, locationName) {
  const w = weatherForCode(data.weather_code);
  currentLocation.textContent = locationName;
  currentTime.textContent = formatTime() + ' · Local time';
  currentTemp.textContent = Math.round(data.temperature_2m) + '°';
  currentIcon.textContent = w.icon;
  currentIcon.setAttribute('aria-label', w.desc);
  currentDesc.textContent = w.desc;
  currentHumidity.textContent = data.relative_humidity_2m + '%';
  currentWind.textContent = data.wind_speed_10m + ' km/h';
  currentFeels.textContent = Math.round(data.apparent_temperature) + '°';
  currentSection.classList.remove('hidden');
}

function renderForecast(daily) {
  forecastList.innerHTML = '';
  daily.time.forEach((date, i) => {
    const w = weatherForCode(daily.weather_code[i]);
    const card = document.createElement('div');
    card.className = 'forecast-card-day';
    card.innerHTML = `
      <span class="day">${formatDate(date)}</span>
      <span class="date">${date}</span>
      <span class="icon" aria-hidden="true">${w.icon}</span>
      <span class="temps">${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°</span>
      <span class="desc">${w.desc}</span>
    `;
    forecastList.appendChild(card);
  });
  forecastSection.classList.remove('hidden');
}

async function fetchWeather(city) {
  hideAllStates();
  showLoading();
  searchBtn.disabled = true;
  searchBtn.textContent = 'Searching…';

  try {
    // 1. Geocode the city
    const geoResp = await fetch(`${GEOCODE_URL}?name=${encodeURIComponent(city)}&count=5&language=en&format=json`);
    if (!geoResp.ok) throw new Error('Geocoding service responded with an error.');
    const geoData = await geoResp.json();
    if (!geoData.results || geoData.results.length === 0) {
      showEmpty();
      return;
    }
    const place = geoData.results[0];
    const locationName = [place.name, place.country].filter(Boolean).join(', ');

    // 2. Fetch forecast
    const fcResp = await fetch(
      `${FORECAST_URL}?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto`
    );
    if (!fcResp.ok) throw new Error('Weather service responded with an error.');
    const fcData = await fcResp.json();

    renderCurrent(fcData.current, locationName);
    renderForecast(fcData.daily);
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      showError('Network unavailable. Please check your internet connection and try again.');
    } else {
      showError(err.message || 'Unable to load weather data. Please try again later.');
    }
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = 'Search';
  }
}

function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) {
    cityInput.focus();
    showError('Please enter a city name.');
    return;
  }
  fetchWeather(city);
}

function init() {
  searchBtn.addEventListener('click', handleSearch);
  cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
  });
  cityInput.addEventListener('input', () => {
    errorBox.classList.add('hidden');
    clearTimeout(debounceTimer);
  });
}

init();
