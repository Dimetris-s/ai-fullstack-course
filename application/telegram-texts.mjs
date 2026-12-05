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

const escapeHtml = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const formatNumber = (value) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 4 }).format(value);

export const telegramTexts = {
  commandList(commands) {
    return commands.map(({ command, description }) => `/${command} — ${description}`).join("\n");
  },

  greeting({ firstName, commands }) {
    const name = firstName ? `, ${escapeHtml(firstName)}` : "";
    return `👋 Привет${name}! Я умею вот что:\n\n${this.commandList(commands)}`;
  },

  unknownCommand({ commands }) {
    return `🤔 Не понял команду. Вот что я умею:\n\n${this.commandList(commands)}`;
  },

  weatherUsage() {
    return "Формат: <code>/weather город</code>, например <code>/weather Минск</code> или <code>/weather New York</code>.";
  },

  weatherMissingLocation() {
    return `😕 Не указан город.\n${this.weatherUsage()}`;
  },

  locationNotFound({ location }) {
    return `😕 Не понял, что за место «${escapeHtml(location)}». Проверь название.\n${this.weatherUsage()}`;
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

  convertUsage() {
    return "Формат: <code>/convert сумма из_валюты в_валюту</code>, например <code>/convert 100 EUR USD</code>.";
  },

  convertWrongArgs() {
    return `😕 Нужно три значения: сумма и две валюты.\n${this.convertUsage()}`;
  },

  invalidAmount() {
    return `😕 Сумма должна быть положительным числом, например <code>100</code> или <code>12.5</code>.\n${this.convertUsage()}`;
  },

  unknownCurrency({ unknown, currencies }) {
    return [
      `😕 Не знаю валюту: <code>${escapeHtml(unknown.join(" "))}</code>.`,
      `Доступны: <code>${currencies.join(" ")}</code>`,
      this.convertUsage(),
    ].join("\n");
  },

  conversion({ amount, from, to, result, rate, date }) {
    const lines = [
      `💱 <b>${formatNumber(amount)} ${from} = ${formatNumber(result)} ${to}</b>`,
      `Курс: 1 ${from} = ${formatNumber(rate)} ${to}`,
    ];
    if (date) lines.push(`Данные ЕЦБ на ${date}`);
    return lines.join("\n");
  },

  joke(joke) {
    const body = joke.setup
      ? `${escapeHtml(joke.setup)}\n\n<tg-spoiler>${escapeHtml(joke.delivery)}</tg-spoiler>`
      : escapeHtml(joke.text);
    return `😂 <i>${escapeHtml(joke.category)}</i>\n\n${body}`;
  },

  unknownJokeCategory({ category, categories }) {
    return [
      `😕 Не знаю категорию «${escapeHtml(category)}».`,
      `Доступны: <code>${categories.join(" ")}</code>`,
      "Например: <code>/joke programming</code>",
    ].join("\n");
  },

  dogCaption() {
    return "🐶 Гав!";
  },

  error() {
    return "⚠️ Сервис сейчас не отвечает, поэтому не получилось выполнить команду. Попробуй ещё раз чуть позже.";
  },
};
