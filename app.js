const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

const locationNameEl = document.getElementById("location-name");
const coordsEl = document.getElementById("coords");
const timeBadgeEl = document.getElementById("time-badge");
const temperatureEl = document.getElementById("temperature");
const windSpeedEl = document.getElementById("wind-speed");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

async function fetchCityCoords(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to search city.");
  }
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`No city found for "${city}".`);
  }
  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to load weather data.");
  }
  return res.json();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  searchBtn.disabled = true;
  resultEl.classList.add("hidden");
  setStatus("Loading weather...");

  try {
    const place = await fetchCityCoords(city);
    const weatherData = await fetchWeather(place.latitude, place.longitude);

    const current = weatherData.current;
    const units = weatherData.current_units;

    const regionParts = [place.name, place.admin1, place.country].filter(Boolean);
    locationNameEl.textContent = regionParts.join(", ");
    coordsEl.textContent = `Lat ${place.latitude.toFixed(2)}, Lon ${place.longitude.toFixed(2)}`;
    timeBadgeEl.textContent = current.time.replace("T", " ");
    temperatureEl.textContent = `${current.temperature_2m} ${units.temperature_2m}`;
    windSpeedEl.textContent = `${current.wind_speed_10m} ${units.wind_speed_10m}`;

    resultEl.classList.remove("hidden");
    setStatus("");
  } catch (err) {
    setStatus(err.message || "Something went wrong.", true);
  } finally {
    searchBtn.disabled = false;
  }
});
