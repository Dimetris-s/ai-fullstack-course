import { WEATHER_API_KEY } from '../token.mjs';

const CURRENT_WEATHER_URL = "https://api.weatherapi.com/v1/current.json";
const LOCATION_NOT_FOUND_CODE = 1006;

// Коды состояний WeatherAPI.com → нейтральные состояния, чтобы остальные слои не знали формат API.
// Полный список: https://www.weatherapi.com/docs/weather_conditions.json
const CONDITION_BY_CODE = {
  1000: "clear",
  1003: "partlyCloudy",
  1006: "cloudy", 1009: "cloudy",
  1030: "fog", 1135: "fog", 1147: "fog",
  1072: "drizzle", 1150: "drizzle", 1153: "drizzle", 1168: "drizzle", 1171: "drizzle",
  1063: "rain", 1180: "rain", 1183: "rain", 1186: "rain", 1189: "rain", 1192: "rain", 1195: "rain",
  1198: "rain", 1201: "rain", 1240: "rain", 1243: "rain", 1246: "rain",
  1066: "snow", 1069: "snow", 1114: "snow", 1117: "snow", 1204: "snow", 1207: "snow", 1210: "snow",
  1213: "snow", 1216: "snow", 1219: "snow", 1222: "snow", 1225: "snow", 1237: "snow", 1249: "snow",
  1252: "snow", 1255: "snow", 1258: "snow", 1261: "snow", 1264: "snow",
  1087: "thunderstorm", 1273: "thunderstorm", 1276: "thunderstorm", 1279: "thunderstorm", 1282: "thunderstorm",
};

export const weatherApiClient = {
  // location — город, страна или любая строка, которую понимает WeatherAPI. null — место не найдено.
  async getCurrentWeather({ location }) {
    const params = new URLSearchParams({ key: WEATHER_API_KEY, q: location, lang: "ru" });
    const response = await fetch(`${CURRENT_WEATHER_URL}?${params}`);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (data?.error?.code === LOCATION_NOT_FOUND_CODE) return null;
      throw new Error(`WeatherAPI error ${response.status}: ${data?.error?.message ?? "no body"}`);
    }

    const { location: place, current } = data;

    return {
      place: {
        name: place.name,
        country: place.country,
      },
      weather: {
        temperature: current.temp_c,
        feelsLike: current.feelslike_c,
        humidity: current.humidity,
        windSpeed: current.wind_kph / 3.6,
        condition: CONDITION_BY_CODE[current.condition.code] ?? "unknown",
        description: current.condition.text,
      },
    };
  },
};
