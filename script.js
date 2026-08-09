// Open-Meteo APIs
const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";


// ==========================================
// DOM ELEMENTS
// ==========================================

const searchForm = document.getElementById("searchForm");

const cityInput = document.getElementById("cityInput");

const locationBtn = document.getElementById("locationBtn");

const unitToggle = document.getElementById("unitToggle");

const loading = document.getElementById("loading");

const errorMessage = document.getElementById("errorMessage");

const errorText = document.getElementById("errorText");

const weatherContent =
    document.getElementById("weatherContent");


// ==========================================
// WEATHER STATE
// ==========================================

let currentUnit = "C";

let currentWeatherData = null;

let currentLocation = null;


// ==========================================
// WEATHER CODE
// ==========================================

function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            description: "Clear sky",
            icon: "☀️"
        },

        1: {
            description: "Mainly clear",
            icon: "🌤️"
        },

        2: {
            description: "Partly cloudy",
            icon: "⛅"
        },

        3: {
            description: "Overcast",
            icon: "☁️"
        },

        45: {
            description: "Fog",
            icon: "🌫️"
        },

        48: {
            description: "Rime fog",
            icon: "🌫️"
        },

        51: {
            description: "Light drizzle",
            icon: "🌦️"
        },

        53: {
            description: "Moderate drizzle",
            icon: "🌦️"
        },

        55: {
            description: "Dense drizzle",
            icon: "🌧️"
        },

        61: {
            description: "Slight rain",
            icon: "🌦️"
        },

        63: {
            description: "Moderate rain",
            icon: "🌧️"
        },

        65: {
            description: "Heavy rain",
            icon: "🌧️"
        },

        71: {
            description: "Slight snow",
            icon: "🌨️"
        },

        73: {
            description: "Moderate snow",
            icon: "❄️"
        },

        75: {
            description: "Heavy snow",
            icon: "❄️"
        },

        80: {
            description: "Rain showers",
            icon: "🌦️"
        },

        81: {
            description: "Moderate rain showers",
            icon: "🌧️"
        },

        82: {
            description: "Heavy rain showers",
            icon: "⛈️"
        },

        95: {
            description: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            description: "Thunderstorm with hail",
            icon: "⛈️"
        },

        99: {
            description: "Thunderstorm with heavy hail",
            icon: "⛈️"
        }

    };


    return (
        weatherCodes[code] || {
            description: "Unknown",
            icon: "🌡️"
        }
    );
}


// ==========================================
// SHOW LOADING
// ==========================================

function showLoading() {

    loading.classList.remove("hidden");

    weatherContent.classList.add("hidden");

    errorMessage.classList.add("hidden");

}


// ==========================================
// HIDE LOADING
// ==========================================

function hideLoading() {

    loading.classList.add("hidden");

}


// ==========================================
// SHOW ERROR
// ==========================================

function showError(message) {

    hideLoading();

    weatherContent.classList.add("hidden");

    errorText.textContent = message;

    errorMessage.classList.remove("hidden");

}


// ==========================================
// FORMAT TIME
// ==========================================

function formatTime(dateTime) {

    if (!dateTime) {
        return "--:--";
    }


    const date = new Date(dateTime);


    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateString) {

    const date = new Date(dateString);


    return date.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );

}


// ==========================================
// CONVERT TEMPERATURE
// ==========================================

function convertTemperature(celsius) {

    if (currentUnit === "C") {
        return Math.round(celsius);
    }


    return Math.round(
        (celsius * 9 / 5) + 32
    );

}


// ==========================================
// GET TEMPERATURE UNIT
// ==========================================

function getTemperatureUnit() {

    return currentUnit === "C"
        ? "°C"
        : "°F";

}


// ==========================================
// SEARCH CITY
// ==========================================

async function searchCity(city) {

    if (!city.trim()) {

        showError(
            "Please enter a city name."
        );

        return;

    }


    showLoading();


    try {

        const url =
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Unable to search for the city."
            );

        }


        const data =
            await response.json();


        if (
            !data.results ||
            data.results.length === 0
        ) {

            throw new Error(
                "City not found. Please check the spelling."
            );

        }


        const location =
            data.results[0];


        await getWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );

    }

    catch (error) {

        showError(
            error.message ||
            "Something went wrong."
        );

    }

}


// ==========================================
// GET WEATHER
// ==========================================

async function getWeather(
    latitude,
    longitude,
    cityName,
    countryName
) {

    showLoading();


    try {

        const params = new URLSearchParams({

            latitude: latitude,

            longitude: longitude,

            current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,wind_speed_10m",

            hourly:
                "temperature_2m,relative_humidity_2m,precipitation_probability,weather_code",

            daily:
                "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum",

            timezone: "auto",

            forecast_days: "7"

        });


        const response =
            await fetch(
                `${WEATHER_API}?${params}`
            );


        if (!response.ok) {

            throw new Error(
                "Unable to fetch weather information."
            );

        }


        const data =
            await response.json();


        currentWeatherData = data;


        currentLocation = {
            city: cityName,
            country: countryName
        };


        displayWeather(
            data,
            cityName,
            countryName
        );

    }

    catch (error) {

        showError(
            error.message ||
            "Unable to load weather data."
        );

    }

}


// ==========================================
// DISPLAY WEATHER
// ==========================================

function displayWeather(
    data,
    cityName,
    countryName
) {

    hideLoading();

    errorMessage.classList.add("hidden");

    weatherContent.classList.remove("hidden");


    const current =
        data.current;


    const weatherInfo =
        getWeatherInfo(
            current.weather_code
        );


    // Location

    document.getElementById(
        "cityName"
    ).textContent =
        cityName;


    document.getElementById(
        "countryName"
    ).textContent =
        countryName || "";


    // Date

    document.getElementById(
        "currentDate"
    ).textContent =
        formatDate(
            current.time.split("T")[0]
        );


    // Weather Icon

    document.getElementById(
        "weatherIcon"
    ).textContent =
        weatherInfo.icon;


    // Temperature

    document.getElementById(
        "temperature"
    ).textContent =
        convertTemperature(
            current.temperature_2m
        );


    document.getElementById(
        "temperatureUnit"
    ).textContent =
        getTemperatureUnit();


    // Description

    document.getElementById(
        "weatherDescription"
    ).textContent =
        weatherInfo.description;


    // Feels Like

    document.getElementById(
        "feelsLike"
    ).textContent =
        convertTemperature(
            current.apparent_temperature
        );


    document.getElementById(
        "feelsUnit"
    ).textContent =
        getTemperatureUnit();


    // Humidity

    document.getElementById(
        "humidity"
    ).textContent =
        `${current.relative_humidity_2m}%`;


    // Wind

    document.getElementById(
        "windSpeed"
    ).textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;


    // Cloud

    document.getElementById(
        "cloudCover"
    ).textContent =
        `${current.cloud_cover}%`;


    // Rain

    document.getElementById(
        "rain"
    ).textContent =
        `${current.rain ?? 0} mm`;


    // Sunrise

    document.getElementById(
        "sunrise"
    ).textContent =
        formatTime(
            data.daily.sunrise[0]
        );


    // Sunset

    document.getElementById(
        "sunset"
    ).textContent =
        formatTime(
            data.daily.sunset[0]
        );


    displayForecast(
        data.daily
    );

}


// ==========================================
// DISPLAY FORECAST
// ==========================================

function displayForecast(daily) {

    const container =
        document.getElementById(
            "forecastContainer"
        );


    container.innerHTML = "";


    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {

        const weatherInfo =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const date =
            new Date(
                daily.time[i]
            );


        const day =
            date.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


        const maxTemperature =
            convertTemperature(
                daily.temperature_2m_max[i]
            );


        const minTemperature =
            convertTemperature(
                daily.temperature_2m_min[i]
            );


        const rain =
            daily.precipitation_sum[i] || 0;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "forecast-card";


        card.innerHTML = `

            <div class="forecast-day">
                ${day}
            </div>

            <div class="forecast-icon">
                ${weatherInfo.icon}
            </div>

            <div>
                ${weatherInfo.description}
            </div>

            <div class="forecast-temp">
                ${maxTemperature}${getTemperatureUnit()}
            </div>

            <div class="forecast-low">
                Low: ${minTemperature}${getTemperatureUnit()}
            </div>

            <div class="forecast-rain">
                💧 ${Number(rain).toFixed(1)} mm
            </div>

        `;


        container.appendChild(card);

    }

}


// ==========================================
// SEARCH FORM
// ==========================================

searchForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const city =
            cityInput.value.trim();


        searchCity(city);

    }
);


// ==========================================
// UNIT TOGGLE
// ==========================================

unitToggle.addEventListener(
    "click",
    function () {

        if (currentUnit === "C") {

            currentUnit = "F";

        }

        else {

            currentUnit = "C";

        }


        if (
            currentWeatherData &&
            currentLocation
        ) {

            displayWeather(
                currentWeatherData,
                currentLocation.city,
                currentLocation.country
            );

        }

    }
);


// ==========================================
// GET USER LOCATION
// ==========================================

locationBtn.addEventListener(
    "click",
    function () {

        if (!navigator.geolocation) {

            showError(
                "Geolocation is not supported by your browser."
            );

            return;

        }


        showLoading();


        navigator.geolocation.getCurrentPosition(

            async function (position) {

                const latitude =
                    position.coords.latitude;


                const longitude =
                    position.coords.longitude;


                try {

                    // Reverse geocoding using Open-Meteo

                    const url =
                        `${GEOCODING_API}?latitude=${latitude}&longitude=${longitude}&count=1&language=en&format=json`;


                    const response =
                        await fetch(url);


                    let city =
                        "Your Location";


                    let country =
                        "";


                    if (response.ok) {

                        const data =
                            await response.json();


                        if (
                            data.results &&
                            data.results.length > 0
                        ) {

                            city =
                                data.results[0].name;

                            country =
                                data.results[0].country || "";

                        }

                    }


                    await getWeather(
                        latitude,
                        longitude,
                        city,
                        country
                    );

                }

                catch (error) {

                    showError(
                        "Unable to load weather for your location."
                    );

                }

            },


            function () {

                showError(
                    "Location permission was denied or unavailable."
                );

            }

        );

    }
);


// ==========================================
// DEFAULT CITY
// ==========================================

searchCity("Mumbai");

