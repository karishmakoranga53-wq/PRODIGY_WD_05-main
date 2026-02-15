const API_KEY = 'YOUR_API_KEY_HERE'; 
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const cityName = document.getElementById('cityName');
const currentDate = document.getElementById('currentDate');
const temperature = document.getElementById('temperature');
const weatherIcon = document.getElementById('weatherIcon');
const weatherDesc = document.getElementById('weatherDesc');
const weatherDetails = document.getElementById('weatherDetails');
const forecastContainer = document.getElementById('forecastContainer');
const errorMessage = document.getElementById('errorMessage');
const loadingState = document.getElementById('loadingState');
const weatherContent = document.getElementById('weatherContent');
const weatherIcons = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️',
    'Smoke': '🌫️',
    'Haze': '🌫️',
    'Dust': '🌫️',
    'Fog': '🌫️',
    'Sand': '🌫️',
    'Ash': '🌫️',
    'Squall': '🌬️',
    'Tornado': '🌪️'
};
document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    getWeatherByCity('Dehradun');
});
function updateDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('en-US', options);
}

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherByCity(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherByCity(city);
        }
    }
});
function showLoading() {
    loadingState.style.display = 'block';
    weatherContent.style.display = 'none';
    errorMessage.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
    weatherContent.style.display = 'block';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    loadingState.style.display = 'none';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

async function getWeatherByCity(city) {
    showLoading();
    
    try {
        if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
            setTimeout(() => {
                displayMockWeather(city);
            }, 500);
            return;
        }
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        displayWeather(data);
        
        const forecastResponse = await fetch(`${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        const forecastData = await forecastResponse.json();
        displayForecast(forecastData);
        
        hideLoading();
    } catch (error) {
        showError('City not found. Please try again.');
        hideLoading();
    }
}
function displayWeather(data) {
    cityName.textContent = data.name;
    temperature.textContent = `${Math.round(data.main.temp)}°`;
    weatherDesc.textContent = data.weather[0].main;
    weatherDetails.textContent = `${data.clouds.all}% Clouds • Humidity: ${data.main.humidity}%`;
    const condition = data.weather[0].main;
    updateWeatherIcon(condition);
}
function displayMockWeather(city) {
    const mockData = {
        name: city,
        temp: Math.floor(Math.random() * 15) + 20,
        condition: ['Clear', 'Clouds', 'Rain'][Math.floor(Math.random() * 3)],
        clouds: Math.floor(Math.random() * 100),
        humidity: Math.floor(Math.random() * 30) + 50
    };

    cityName.textContent = mockData.name;
    temperature.textContent = `${mockData.temp}°`;
    weatherDesc.textContent = mockData.condition;
    weatherDetails.textContent = `${mockData.clouds}% Clouds • Humidity: ${mockData.humidity}%`;
    
    updateWeatherIcon(mockData.condition);
    displayMockForecast();
    hideLoading();
}
function updateWeatherIcon(condition) {
    const icon = weatherIcons[condition] || '☀️';
    
    if (condition === 'Clear') {
        weatherIcon.innerHTML = '<div class="sun-icon"></div>';
    } else {
        weatherIcon.innerHTML = `<div style="font-size: 80px;">${icon}</div>`;
    }
}

function displayForecast(data) {
    forecastContainer.innerHTML = '';
    const dailyForecasts = data.list.filter(item => 
        item.dt_txt.includes('12:00:00')
    ).slice(0, 5);

    dailyForecasts.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
        const temp = Math.round(day.main.temp);
        const condition = day.weather[0].main;
        const icon = weatherIcons[condition] || '☀️';

        const forecastDay = document.createElement('div');
        forecastDay.className = 'forecast-day';
        forecastDay.innerHTML = `
            <div class="forecast-day-name">${dayName}</div>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temp">${temp}°</div>
        `;
        forecastContainer.appendChild(forecastDay);
    });
}
function displayMockForecast() {
    forecastContainer.innerHTML = '';
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU'];
    const conditions = ['Clear', 'Clouds', 'Rain', 'Clouds', 'Clear'];

    days.forEach((day, index) => {
        const temp = Math.floor(Math.random() * 10) + 25;
        const condition = conditions[index];
        const icon = weatherIcons[condition] || '☀️';

        const forecastDay = document.createElement('div');
        forecastDay.className = 'forecast-day';
        forecastDay.innerHTML = `
            <div class="forecast-day-name">${day}</div>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temp">${temp}°</div>
        `;
        forecastContainer.appendChild(forecastDay);
    });
}
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                getWeatherByCoords(lat, lon);
            },
            error => {
                console.error('Error getting location:', error);
            }
        );
    }
}
async function getWeatherByCoords(lat, lon) {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        return;
    }

    showLoading();
    
    try {
        const response = await fetch(`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data = await response.json();
        displayWeather(data);
        
        const forecastResponse = await fetch(`${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const forecastData = await forecastResponse.json();
        displayForecast(forecastData);
        
        hideLoading();
    } catch (error) {
        showError('Unable to fetch weather data.');
        hideLoading();
    }
}
