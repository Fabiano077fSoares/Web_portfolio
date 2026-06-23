/**
 * Weather Forecast Application
 * Uses Open-Meteo API for free weather data.
 * Features: City search, Geolocation, Dynamic Backgrounds.
 */

class WeatherApp {
    constructor() {
        // DOM Elements
        this.cityInput = document.getElementById('city-input');
        this.searchBtn = document.getElementById('search-btn');
        this.geoBtn = document.getElementById('geo-btn');
        this.weatherDisplay = document.getElementById('weather-display');
        this.loading = document.getElementById('loading');
        this.errorContainer = document.getElementById('error-message');

        // Data Elements
        this.currentTemp = document.getElementById('current-temp');
        this.cityName = document.getElementById('city-name');
        this.weatherDesc = document.getElementById('weather-description');
        this.currentDate = document.getElementById('current-date');
        this.feelsLike = document.getElementById('feels-like');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('wind-speed');
        this.uvIndex = document.getElementById('uv-index');
        this.iconContainer = document.getElementById('weather-icon-container');
        this.forecastContainer = document.getElementById('forecast-container');

        this.init();
    }

    init() {
        // Event Listeners
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        this.geoBtn.addEventListener('click', () => this.getUserLocation());

        // Initial Load (Default City)
        this.fetchWeather('São Paulo');
    }

    /**
     * Handles the search button click or Enter key.
     */
    async handleSearch() {
        const city = this.cityInput.value.trim();
        if (city) {
            await this.fetchWeather(city);
            this.cityInput.value = '';
        }
    }

    /**
     * Gets coordinates for a city name using Open-Meteo Geocoding API.
     */
    async getCoordinates(city) {
        try {
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`);
            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                throw new Error('Cidade não encontrada');
            }

            return data.results[0];
        } catch (error) {
            console.error('Error fetching coordinates:', error);
            throw error;
        }
    }

    /**
     * Fetches weather data from Open-Meteo API.
     */
    async fetchWeather(query) {
        this.showLoading();

        try {
            let lat, lon, name;

            if (typeof query === 'string') {
                const coords = await this.getCoordinates(query);
                lat = coords.latitude;
                lon = coords.longitude;
                name = coords.name + (coords.admin1 ? `, ${coords.admin1}` : '');
            } else {
                lat = query.lat;
                lon = query.lon;
                name = query.name || 'Sua Localização';
            }

            const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&timezone=auto`);
            const weatherData = await weatherResponse.json();

            this.updateUI(weatherData, name);
            this.showDisplay();
        } catch (error) {
            this.showError(error.message);
        }
    }

    /**
     * Updates the UI with fetched data.
     */
    updateUI(data, name) {
        const current = data.current;
        const daily = data.daily;

        // Current Weather
        this.cityName.textContent = name;
        this.currentTemp.textContent = Math.round(current.temperature_2m);
        this.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
        this.humidity.textContent = `${current.relative_humidity_2m}%`;
        this.windSpeed.textContent = `${current.wind_speed_10m} km/h`;
        this.uvIndex.textContent = daily.uv_index_max[0];

        const weatherInfo = this.getWeatherInfo(current.weather_code, current.is_day);
        this.weatherDesc.textContent = weatherInfo.label;
        this.iconContainer.innerHTML = weatherInfo.icon;

        // Date
        const date = new Date();
        this.currentDate.textContent = date.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });

        // Forecast (next 5 days)
        this.forecastContainer.innerHTML = '';
        for (let i = 1; i < 6; i++) {
            const dayInfo = this.getWeatherInfo(daily.weather_code[i], 1);
            const item = document.createElement('div');
            item.className = 'forecast-item';

            const forecastDate = new Date();
            forecastDate.setDate(date.getDate() + i);
            const dayName = forecastDate.toLocaleDateString('pt-BR', { weekday: 'short' });

            item.innerHTML = `
                <div class="forecast-day">${dayName}</div>
                <div class="forecast-icon">${dayInfo.icon}</div>
                <div class="forecast-temp">
                    ${Math.round(daily.temperature_2m_max[i])}° / 
                    <span style="color: var(--text-muted)">${Math.round(daily.temperature_2m_min[i])}°</span>
                </div>
            `;
            this.forecastContainer.appendChild(item);
        }

        // Update body background blob colors based on weather
        this.updateBackground(current.weather_code);
    }

    /**
     * Maps weather codes to labels and icons.
     */
    getWeatherInfo(code, isDay) {
        const icons = {
            clear: isDay ? '☀️' : '🌙',
            cloudy: isDay ? '🌥️' : '☁️',
            overcast: '☁️',
            rain: '🌧️',
            drizzle: '🌦️',
            storm: '⛈️',
            snow: '❄️',
            fog: '🌫️'
        };

        if (code === 0) return { label: 'Céu Limpo', icon: icons.clear, type: 'sunny' };
        if (code <= 3) return { label: 'Parcialmente Nublado', icon: icons.cloudy, type: 'cloudy' };
        if (code <= 48) return { label: 'Nevoeiro', icon: icons.fog, type: 'cloudy' };
        if (code <= 55) return { label: 'Garoa', icon: icons.drizzle, type: 'rainy' };
        if (code <= 65) return { label: 'Chuva', icon: icons.rain, type: 'rainy' };
        if (code <= 77) return { label: 'Neve', icon: icons.snow, type: 'rainy' };
        if (code <= 82) return { label: 'Pancadas de Chuva', icon: icons.rain, type: 'rainy' };
        if (code <= 99) return { label: 'Tempestade', icon: icons.storm, type: 'rainy' };

        return { label: 'Desconhecido', icon: '❓', type: 'cloudy' };
    }

    updateBackground(code) {
        const info = this.getWeatherInfo(code, 1);
        const blobs = document.querySelectorAll('.blob');

        let color1, color2;
        if (info.type === 'sunny') {
            color1 = '#f8b500';
            color2 = '#fceabb';
        } else if (info.type === 'rainy') {
            color1 = '#2a5298';
            color2 = '#1e3c72';
        } else {
            color1 = '#818cf8';
            color2 = '#38bdf8';
        }

        blobs[0].style.background = color1;
        blobs[1].style.background = color2;
    }

    /**
     * Geolocation API to get user's current position.
     */
    getUserLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocalização não suportada pelo seu navegador.');
            return;
        }

        this.showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                this.fetchWeather({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                    name: 'Sua Localização'
                });
            },
            (error) => {
                this.showError('Não foi possível obter sua localização.');
            }
        );
    }

    showLoading() {
        this.loading.style.display = 'flex';
        this.weatherDisplay.style.display = 'none';
        this.errorContainer.style.display = 'none';
    }

    showDisplay() {
        this.loading.style.display = 'none';
        this.weatherDisplay.style.display = 'block';
    }

    showError(msg) {
        this.loading.style.display = 'none';
        this.weatherDisplay.style.display = 'none';
        this.errorContainer.style.display = 'flex';
        document.getElementById('error-text').textContent = msg;
    }
}

// Start the App
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});
