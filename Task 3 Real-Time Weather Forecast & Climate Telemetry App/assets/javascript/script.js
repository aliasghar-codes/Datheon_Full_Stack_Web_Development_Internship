const API_KEY = 'eaf628827bd5dfd710b5eae3d4934426';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const searchCityForm = document.getElementById('search_city_form');
const cityInput = document.getElementById('city_value');
const searchButton = document.querySelector('#search_city_form button');

const errorMessage = document.querySelector('.error_message');
const loader = document.querySelector('.loader');
const weatherContainer = document.querySelector('.weather_container');
const noWeatherMsg = document.querySelector('.no_weather');

const weatherThemes = [
    'weather_sunny',
    'weather_cloudy',
    'weather_rainy',
    'weather_snowy',
    'weather_night',
];

const iconPaths = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    rain: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/>',
    thunder:
        '<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',
    snow: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>',
    fog: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 17H7M17 21H9"/>',
};

const escapeHTML = (text) =>
    String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const getWeatherIcon = (main, icon) => {
    let iconName = 'fog';

    if (main === 'Clear') iconName = icon.endsWith('n') ? 'moon' : 'sun';
    else if (main === 'Clouds') iconName = 'cloud';
    else if (main === 'Rain' || main === 'Drizzle') iconName = 'rain';
    else if (main === 'Thunderstorm') iconName = 'thunder';
    else if (main === 'Snow') iconName = 'snow';

    return `<svg class="weather_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${iconPaths[iconName]}</svg>`;
};

const getWeatherTheme = (weather) => {
    const rainyConditions = ['Rain', 'Drizzle', 'Thunderstorm'];

    if (rainyConditions.includes(weather.main)) return 'weather_rainy';
    if (weather.main === 'Snow') return 'weather_snowy';
    if (weather.icon.endsWith('n')) return 'weather_night';
    if (weather.main === 'Clear') return 'weather_sunny';

    return 'weather_cloudy';
};

const applyTheme = (themeClass) => {
    document.body.classList.remove(...weatherThemes);
    document.body.classList.add(themeClass);
};

const showError = (msg) => {
    errorMessage.textContent = msg;
};

const showLoader = () => {
    loader.style.display = 'block';
    weatherContainer.style.display = 'none';
    noWeatherMsg.style.display = 'none';
    searchButton.disabled = true;
};

const hideLoader = () => {
    loader.style.display = 'none';
    searchButton.disabled = false;
};

const fetchWeatherData = async (city) => {
    const encodedCity = encodeURIComponent(city);

    const [currentResponse, forecastResponse] = await Promise.all([
        fetch(`${BASE_URL}/weather?q=${encodedCity}&units=metric&appid=${API_KEY}`),
        fetch(`${BASE_URL}/forecast?q=${encodedCity}&units=metric&appid=${API_KEY}`),
    ]);

    if (currentResponse.status === 404) throw new Error('CITY_NOT_FOUND');
    if (currentResponse.status === 401) throw new Error('INVALID_KEY');
    if (currentResponse.status === 429) throw new Error('TOO_MANY_REQUESTS');

    if (!currentResponse.ok || !forecastResponse.ok) {
        throw new Error('SERVER_ERROR');
    }

    return {
        current: await currentResponse.json(),
        forecast: await forecastResponse.json(),
    };
};

const getErrorMessage = (error) => {
    if (error.message === 'CITY_NOT_FOUND') {
        return "We couldn't find that city. Check the spelling and try again.";
    }
    if (error.message === 'INVALID_KEY') {
        return 'The API key is invalid or not active yet.';
    }
    if (error.message === 'TOO_MANY_REQUESTS') {
        return 'Too many requests. Please wait a minute and try again.';
    }
    if (error instanceof TypeError) {
        return 'Network error. Please check your internet connection.';
    }

    return 'Something went wrong. Please try again.';
};

// the forecast api gives data every 3 hours, so group it by the city's local day
const getDailyForecast = (forecastList, timezone) => {
    const days = {};

    forecastList.forEach((item) => {
        const localDate = new Date((item.dt + timezone) * 1000);
        const dayKey = localDate.toISOString().slice(0, 10);

        if (!days[dayKey]) {
            days[dayKey] = { date: localDate, temps: [], entries: [] };
        }

        days[dayKey].temps.push(item.main.temp);
        days[dayKey].entries.push({
            hour: localDate.getUTCHours(),
            weather: item.weather[0],
        });
    });

    return Object.values(days)
        .slice(0, 5)
        .map((day) => {
            const middayEntry = day.entries.reduce((closest, entry) =>
                Math.abs(entry.hour - 12) < Math.abs(closest.hour - 12)
                    ? entry
                    : closest,
            );

            return {
                date: day.date,
                minTemp: Math.min(...day.temps),
                maxTemp: Math.max(...day.temps),
                weather: middayEntry.weather,
            };
        });
};

const showWeather = (current, forecast) => {
    const weather = current.weather[0];
    const dailyForecast = getDailyForecast(forecast.list, current.timezone);
    const country = current.sys.country ? `, ${current.sys.country}` : '';

    weatherContainer.innerHTML = `
        <h2 class="city_name">${escapeHTML(current.name)}${escapeHTML(country)}</h2>
        <h1 class="temperature">${Math.round(current.main.temp)}°C</h1>
        <div class="condition">
            ${getWeatherIcon(weather.main, weather.icon)}
            <p>${escapeHTML(weather.description.charAt(0).toUpperCase() + weather.description.slice(1))}</p>
        </div>
        <div class="metrics">
            <div class="metric">
                <span>Humidity</span>
                <h4>${current.main.humidity}%</h4>
            </div>
            <div class="metric">
                <span>Wind</span>
                <h4>${Math.round(current.wind.speed * 3.6)} km/h</h4>
            </div>
            <div class="metric">
                <span>Pressure</span>
                <h4>${current.main.pressure} hPa</h4>
            </div>
        </div>
        <div class="forecast_container">
            ${dailyForecast
                .map(
                    (day, index) => `<div class="forecast_day">
                        <h4>${index === 0 ? 'Today' : day.date.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}</h4>
                        ${getWeatherIcon(day.weather.main, day.weather.icon.replace('n', 'd'))}
                        <p>${Math.round(day.maxTemp)}° / ${Math.round(day.minTemp)}°</p>
                    </div>`,
                )
                .join('')}
        </div>`;
};

const getWeather = async (city) => {
    showError('');
    showLoader();

    try {
        const { current, forecast } = await fetchWeatherData(city);

        applyTheme(getWeatherTheme(current.weather[0]));
        showWeather(current, forecast);

        noWeatherMsg.style.display = 'none';
        weatherContainer.style.display = 'block';
    } catch (error) {
        showError(getErrorMessage(error));

        // bring back the previous result if there was one
        if (weatherContainer.innerHTML.trim() !== '') {
            weatherContainer.style.display = 'block';
        } else {
            noWeatherMsg.style.display = 'block';
        }
    } finally {
        hideLoader();
    }
};

searchCityForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("City field can't be empty.");
        return;
    }

    getWeather(city);
});