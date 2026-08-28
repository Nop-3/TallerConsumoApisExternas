/* =========================================================
   Ejercicio 2: Buscador de clima
   API: https://openweathermap.org/api (Current Weather Data)
   Conceptos aplicados: fetch, promesas, async/await, localStorage
   ========================================================= */

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const STORAGE_KEY = "owm_api_key";
const DEFAULT_API_KEY = "10041c830d46826bbb961d9f5e475b60"; // tu key de OpenWeatherMap

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const statusMsg = document.getElementById("statusMsg");
const result = document.getElementById("result");

const apiKeyBox = document.getElementById("apiKeyBox");
const apiKeyInput = document.getElementById("apiKeyInput");
const saveKeyBtn = document.getElementById("saveKeyBtn");
const keyStatus = document.getElementById("keyStatus");

const cityName = document.getElementById("cityName");
const cityCountry = document.getElementById("cityCountry");
const weatherIcon = document.getElementById("weatherIcon");
const temp = document.getElementById("temp");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const minMax = document.getElementById("minMax");

/**
 * Obtiene la API key guardada en localStorage, si existe.
 */
function getApiKey() {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_API_KEY;
}

function initApiKey() {
  const savedKey = getApiKey();
  apiKeyInput.value = savedKey;
  keyStatus.textContent = "API key lista para usar.";
}

saveKeyBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    keyStatus.textContent = "Escribe una key válida antes de guardar.";
    return;
  }
  localStorage.setItem(STORAGE_KEY, key);
  keyStatus.textContent = "API key guardada correctamente.";
  apiKeyBox.open = false;
});

/**
 * Consulta el clima de una ciudad usando async/await.
 */
async function fetchWeather(city) {
  const apiKey = getApiKey();

  if (!apiKey) {
    showStatus("Primero debes guardar tu API key de OpenWeatherMap.", true);
    apiKeyBox.open = true;
    return;
  }

  showStatus("Buscando...");
  result.classList.add("hidden");

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=es`;

  try {
    const response = await fetch(url);

    if (response.status === 401) {
      throw new Error("La API key no es válida o aún no se ha activado (puede tardar unos minutos tras crearla).");
    }
    if (response.status === 404) {
      throw new Error(`No se encontró la ciudad "${city}". Revisa la ortografía.`);
    }
    if (!response.ok) {
      throw new Error(`Error del servidor (${response.status}).`);
    }

    const data = await response.json();
    renderWeather(data);
    showStatus("");
  } catch (error) {
    showStatus(error.message, true);
    console.error("Error al consumir la API del clima:", error);
  }
}

function renderWeather(data) {
  cityName.textContent = `${data.name}`;
  cityCountry.textContent = data.sys?.country ? `${data.sys.country}` : "";

  const icon = data.weather?.[0]?.icon;
  weatherIcon.src = icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : "";
  weatherIcon.alt = data.weather?.[0]?.description || "";

  temp.textContent = `${Math.round(data.main.temp)}°C`;
  description.textContent = data.weather?.[0]?.description || "";

  feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  wind.textContent = `${data.wind.speed} m/s`;
  minMax.textContent = `${Math.round(data.main.temp_min)}° / ${Math.round(data.main.temp_max)}°`;

  result.classList.remove("hidden");
}

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.classList.toggle("error", isError);
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

// Inicio
initApiKey();
