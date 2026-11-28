const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// WMO weather codes → нейтральные состояния, чтобы остальные слои не знали формат Open-Meteo.
const CONDITION_BY_WMO_CODE = {
  0: "clear",
  1: "partlyCloudy", 2: "partlyCloudy",
  3: "cloudy",
  45: "fog", 48: "fog",
  51: "drizzle", 53: "drizzle", 55: "drizzle", 56: "drizzle", 57: "drizzle",
  61: "rain", 63: "rain", 65: "rain", 66: "rain", 67: "rain", 80: "rain", 81: "rain", 82: "rain",
  71: "snow", 73: "snow", 75: "snow", 77: "snow", 85: "snow", 86: "snow",
  95: "thunderstorm", 96: "thunderstorm", 99: "thunderstorm",
};

export const weatherApiClient = {
  async findCity({ name }) {
    const params = new URLSearchParams({ name, count: "1", language: "ru" });
    const response = await fetch(`${GEOCODING_URL}?${params}`);
    if (!response.ok) throw new Error(`Open-Meteo geocoding error ${response.status}`);

    const data = await response.json();
    const city = data.results?.[0];

    if (!city) return null;

    return {
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
    };
  },

  async getCurrentWeather({ latitude, longitude }) {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
      wind_speed_unit: "ms",
      timezone: "auto",
    });
    const response = await fetch(`${FORECAST_URL}?${params}`);
    if (!response.ok) throw new Error(`Open-Meteo forecast error ${response.status}`);

    const data = await response.json();
    const current = data.current;

    return {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      condition: CONDITION_BY_WMO_CODE[current.weather_code] ?? "unknown",
    };
  },
};
