const CONDITION_TEXT = {
  clear: "☀️ Ясно",
  partlyCloudy: "🌤 Переменная облачность",
  cloudy: "☁️ Пасмурно",
  fog: "🌫 Туман",
  drizzle: "🌦 Морось",
  rain: "🌧 Дождь",
  snow: "🌨 Снег",
  thunderstorm: "⛈ Гроза",
  unknown: "🌡 Нет описания",
};

const escapeHtml = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const formatNumber = (value) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 4 }).format(value);

export const telegramTexts = {
  locationButton: "📍 Отправить геолокацию",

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

  askLocation() {
    return "Напиши город, например <code>/weather Berlin</code>, или нажми кнопку ниже, чтобы отправить геолокацию.";
  },

  cityNotFound({ city }) {
    return `😕 Не нашёл город «${escapeHtml(city)}». Попробуй написать иначе, например <code>/weather Kyiv</code>.`;
  },

  weather({ place, weather }) {
    const title = place ? `${escapeHtml(place.name)}, ${escapeHtml(place.country)}` : "По твоей геолокации";
    return [
      `<b>${title}</b>`,
      CONDITION_TEXT[weather.condition],
      `🌡 ${Math.round(weather.temperature)}°C, ощущается как ${Math.round(weather.feelsLike)}°C`,
      `💧 Влажность ${weather.humidity}%`,
      `💨 Ветер ${formatNumber(weather.windSpeed)} м/с`,
    ].join("\n");
  },

  convertUsage() {
    return "Формат: <code>/convert 100 USD EUR</code>";
  },

  invalidAmount() {
    return `Сумма должна быть положительным числом.\n${this.convertUsage()}`;
  },

  unknownCurrency({ currencies }) {
    return `😕 Не знаю такую валюту. Доступны:\n<code>${currencies.join(" ")}</code>`;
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
