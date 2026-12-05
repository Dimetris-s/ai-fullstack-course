import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { showCommandsUseCase } from '../application/show-commands-use-case.mjs';
import { showWeatherUseCase } from '../application/show-weather-use-case.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { showJokeUseCase } from '../application/show-joke-use-case.mjs';
import { showDogUseCase } from '../application/show-dog-use-case.mjs';
import { telegramTexts } from '../application/telegram-texts.mjs';

const AMOUNT_PATTERN = /^\d+([.,]\d+)?$/;

export const telegramMessageRouter = {
  async route(message) {
    const chatId = message.chat.id;

    try {
      if (!message.text) return;

      const [commandWithBot, ...args] = message.text.trim().split(/\s+/);
      const command = commandWithBot.startsWith("/")
        ? commandWithBot.slice(1).split("@")[0].toLowerCase()
        : null;

      switch (command) {
        case "start":
          await showCommandsUseCase.execute({ chatId, firstName: message.from?.first_name });
          break;
        case "weather":
          await showWeatherUseCase.execute({ chatId, city: this.parseCity(args) });
          break;
        case "convert":
          await convertCurrencyUseCase.execute({ chatId, ...this.parseConvertArgs(args) });
          break;
        case "joke":
          await showJokeUseCase.execute({ chatId, category: args.join("") });
          break;
        case "dog":
          await showDogUseCase.execute({ chatId });
          break;
        default:
          await showCommandsUseCase.execute({ chatId, isUnknownCommand: true });
      }
    } catch (error) {
      console.error("Failed to handle message", error);
      await telegramApiClient
        .sendMessage({ chatId, text: telegramTexts.error() })
        .catch((sendError) => console.error("Failed to send error message", sendError));
    }
  },

  // Город может состоять из нескольких слов («New York»), поэтому склеиваем их.
  parseCity(args) {
    return args.length > 0 ? args.join(" ") : undefined;
  },

  // /convert <сумма> <из> <в>. Лишние слова попадают в «в» и не пройдут проверку валюты в use case.
  parseConvertArgs([amountText, from, ...rest]) {
    return {
      amount: this.parseAmount(amountText),
      from,
      to: rest.length > 0 ? rest.join(" ") : undefined,
    };
  },

  // undefined — суммы нет, NaN — вместо суммы что-то, что не является числом.
  parseAmount(text) {
    if (text === undefined) return undefined;
    return AMOUNT_PATTERN.test(text) ? Number(text.replace(",", ".")) : NaN;
  },
};
