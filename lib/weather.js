// Weather helpers for Sulfuric.
// Current conditions + daily high/low from Open-Meteo (free, no API key).
// Location resolution falls back from city-name geocoding to IP geolocation.

const WMO_CODES = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Depositing rime fog",
  51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
  56: "Light freezing drizzle", 57: "Dense freezing drizzle",
  61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain", 66: "Light freezing rain", 67: "Heavy freezing rain",
  71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
  85: "Slight snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail"
};

async function geocode(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const r = await fetch(url, { headers: { "User-Agent": "Sulfuric/5.0" } });
  if (!r.ok) throw new Error(`geocoding ${r.status}`);
  const data = await r.json();
  const hit = data.results?.[0];
  if (!hit) return null;
  return { name: hit.name, country: hit.country || "", admin1: hit.admin1 || "", latitude: hit.latitude, longitude: hit.longitude };
}

async function locate() {
  // Try IP geolocation first so the default is the user's real location.
  try {
    const r = await fetch("https://ipwho.is/", { headers: { "User-Agent": "Sulfuric/5.0" } });
    if (r.ok) {
      const d = await r.json();
      if (d.success && typeof d.latitude === "number" && typeof d.longitude === "number") {
        return { name: d.city || "Your location", country: d.country || "", admin1: d.region || "", latitude: d.latitude, longitude: d.longitude };
      }
    }
  } catch { /* fall through */ }
  try {
    const r = await fetch("http://ip-api.com/json/?fields=status,message,city,country,lat,lon", { headers: { "User-Agent": "Sulfuric/5.0" } });
    if (r.ok) {
      const d = await r.json();
      if (d.status === "success") return { name: d.city || "Your location", country: d.country || "", admin1: "", latitude: d.lat, longitude: d.lon };
    }
  } catch { /* ignore */ }
  return null;
}

async function getWeather(city) {
  let place = null;
  if (city?.trim()) {
    place = await geocode(city.trim());
    if (!place) return { error: `I could not find a place called "${city}". Check the spelling or try a bigger nearby city.` };
  } else {
    place = await locate();
    if (!place) return { error: "I could not determine your location. Please give me a city name." };
  }

  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "1"
  });
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { headers: { "User-Agent": "Sulfuric/5.0" } });
  if (!r.ok) throw new Error(`weather ${r.status}`);
  const data = await r.json();
  const cur = data.current, day = data.daily;
  if (!cur) throw new Error("no weather data");

  const condition = WMO_CODES[cur.weather_code] || "Unknown";
  const location = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
  return {
    location, condition,
    temperature: cur.temperature_2m,
    feelsLike: cur.apparent_temperature,
    humidity: cur.relative_humidity_2m,
    wind: cur.wind_speed_10m,
    precipitation: cur.precipitation,
    isDay: cur.is_day === 1,
    max: day?.temperature_2m_max?.[0],
    min: day?.temperature_2m_min?.[0],
    time: cur.time
  };
}

module.exports = { WMO_CODES, geocode, locate, getWeather };
