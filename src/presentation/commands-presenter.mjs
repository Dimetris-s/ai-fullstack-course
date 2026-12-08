import { telegramFormat } from './telegram-format.mjs';

export const commandsPresenter = {
  greeting({ firstName }) {
    const name = firstName ? `, ${firstName}` : "";
    return telegramFormat.escapeHtml([
      `👋 Привет${name}! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и интересные факты.`,
      "Попробуй, например:",
      "/convert 100 USD EUR",
      "/weather Минск",
      "/joke programming",
      "/dog",
      "/fact",
    ].join("\n"));
  },

  unknownCommand() {
    return telegramFormat.escapeHtml([
      "Рад буду помочь, выбери команду:",
      "/start - приветствие",
      "/convert <сумма> <из валюты> <в валюту> - конвертация, например /convert 100 USD EUR",
      "/weather <город> - погода сейчас, например /weather Минск",
      "/joke [категория] - шутка, например /joke programming",
      "/dog - случайное фото собаки",
      "/fact - случайный факт",
    ].join("\n"));
  },
};
