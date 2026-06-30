const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const bgLayer      = document.getElementById("bgLayer");
const apiBanner    = document.getElementById("apiBanner");
const apiKeyInput  = document.getElementById("apiKeyInput");
const saveKeyBtn   = document.getElementById("saveKeyBtn");
const cityInput    = document.getElementById("cityInput");
const searchBtn    = document.getElementById("searchBtn");
const errorMsg     = document.getElementById("errorMsg");
const weatherCard  = document.getElementById("weatherCard");
const emptyState   = document.getElementById("emptyState");

const cityNameEl   = document.getElementById("cityName");
const countryEl    = document.getElementById("countryName");
const dateEl       = document.getElementById("dateText");
const iconEl       = document.getElementById("weatherIcon");
const descEl       = document.getElementById("weatherDesc");
const tempEl       = document.getElementById("tempValue");
const feelsEl      = document.getElementById("feelsLike");
const humidityEl   = document.getElementById("humidity");
const windEl       = document.getElementById("windSpeed");
const visibilityEl = document.getElementById("visibility");
const pressureEl   = document.getElementById("pressure");

function getSavedKey() {
  return localStorage.getItem("owm_api_key") || "";
}

function initApiKeyUI() {
  const saved = getSavedKey();
  if (saved) {
    apiBanner.classList.add("hidden");
  } else {
    apiBanner.classList.remove("hidden");
  }
}

saveKeyBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    showError("Please paste a valid API key.");
    return;
  }
  localStorage.setItem("owm_api_key", key);
  apiBanner.classList.add("hidden");
  clearError();
});

async function fetchWeather(city) {
  const apiKey = getSavedKey();

  if (!apiKey) {
    showError("Please save your OpenWeatherMap API key first.");
    return;
  }

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {

      const reason = data.message
        ? capitalise(data.message)
        : `Error ${response.status}`;
      showError(reason);
      return;
    }

    renderWeather(data);
    clearError();

  } catch (err) {
    showError("Could not reach the weather service. Check your connection.");
    console.error("Fetch error:", err);
  }
}

function renderWeather(data) {
  const {
    name,
    sys: { country },
    weather: [{ description, icon, main: condition }],
    main: { temp, feels_like, humidity, pressure },
    wind: { speed },
    visibility,
  } = data;

  cityNameEl.textContent  = name;
  countryEl.textContent   = country;
  dateEl.textContent      = formatDate(new Date());

  iconEl.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  iconEl.alt = description;
  descEl.textContent = description;

  tempEl.textContent  = Math.round(temp);
  feelsEl.textContent = Math.round(feels_like);

  humidityEl.textContent   = `${humidity}%`;
  windEl.textContent       = `${(speed * 3.6).toFixed(1)} km/h`; 
  visibilityEl.textContent = visibility >= 1000
    ? `${(visibility / 1000).toFixed(1)} km`
    : `${visibility} m`;
  pressureEl.textContent   = `${pressure} hPa`;

  weatherCard.classList.remove("hidden");
  emptyState.classList.add("hidden");

  applyConditionTheme(condition);
}

const conditionMap = {
  Clear:        "sunny",
  Clouds:       "cloudy",
  Rain:         "rainy",
  Drizzle:      "rainy",
  Thunderstorm: "stormy",
  Snow:         "snowy",
  Mist:         "misty",
  Smoke:        "misty",
  Haze:         "misty",
  Dust:         "misty",
  Fog:          "misty",
  Sand:         "misty",
  Ash:          "misty",
  Squall:       "stormy",
  Tornado:      "stormy",
};

function applyConditionTheme(condition) {
  bgLayer.className = "bg-layer";
  const theme = conditionMap[condition] || "";
  if (theme) bgLayer.classList.add(theme);
}

function formatDate(date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function capitalise(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function showError(msg) {
  errorMsg.textContent = msg;
}

function clearError() {
  errorMsg.textContent = "";
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name.");
    return;
  }
  clearError();
  fetchWeather(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

initApiKeyUI();
