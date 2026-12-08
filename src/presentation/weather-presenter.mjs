import { telegramFormat } from './telegram-format.mjs';

const CONDITION_EMOJI = {
  clear: "☀️",
  partlyCloudy: "🌤",
  cloudy: "☁️",
  fog: "🌫",
  drizzle: "🌦",
  rain: "🌧",
  snow: "🌨",
  thunderstorm: "⛈",
  unknown: "🌡",
};

const { escapeHtml, formatNumber } = telegramFormat;

export const weatherPresenter = {
  usage() {
    return "Формат: <code>/weather город</code>, например <code>/weather Минск</code> или <code>/weather New York</code>.";
  },

  missingLocation() {
    return `😕 Не указан город.\n${this.usage()}`;
  },

  locationNotFound({ location }) {
    return `😕 Не понял, что за место «${escapeHtml(location)}». Проверь название.\n${this.usage()}`;
  },

  weather({ place, weather }) {
    return [
      `<b>${escapeHtml(place.name)}, ${escapeHtml(place.country)}</b>`,
      `${CONDITION_EMOJI[weather.condition]} ${escapeHtml(weather.description)}`,
      `🌡 ${Math.round(weather.temperature)}°C, ощущается как ${Math.round(weather.feelsLike)}°C`,
      `💧 Влажность ${weather.humidity}%`,
      `💨 Ветер ${formatNumber(Math.round(weather.windSpeed * 10) / 10)} м/с`,
    ].join("\n");
  },
};
