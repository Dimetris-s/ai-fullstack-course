import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { showCommandsUseCase } from '../application/show-commands-use-case.mjs';
import { showWeatherUseCase } from '../application/show-weather-use-case.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { showJokeUseCase } from '../application/show-joke-use-case.mjs';
import { showDogUseCase } from '../application/show-dog-use-case.mjs';
import { showFactUseCase } from '../application/show-fact-use-case.mjs';
import { errorPresenter } from './error-presenter.mjs';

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
          await showWeatherUseCase.execute({ chatId, city: this.joinWords(args) });
          break;
        case "convert":
          await convertCurrencyUseCase.execute({ chatId, ...this.parseConvertArgs(args) });
          break;
        case "joke":
          await showJokeUseCase.execute({ chatId, category: this.joinWords(args) });
          break;
        case "dog":
          await showDogUseCase.execute({ chatId });
          break;
        case "fact":
          await showFactUseCase.execute({ chatId });
          break;
        default:
          await showCommandsUseCase.execute({ chatId, isUnknownCommand: true });
      }
    } catch (error) {
      console.error("Failed to handle message", error);
      await telegramApiClient
        .sendMessage({ chatId, text: errorPresenter.error() })
        .catch((sendError) => console.error("Failed to send error message", sendError));
    }
  },

  joinWords(args) {
    return args.length > 0 ? args.join(" ") : undefined;
  },

  parseConvertArgs([amountText, from, ...rest]) {
    return {
      amount: this.parseAmount(amountText),
      from,
      to: rest.length > 0 ? rest.join(" ") : undefined,
    };
  },

  parseAmount(text) {
    if (text === undefined) return undefined;
    return AMOUNT_PATTERN.test(text) ? Number(text.replace(",", ".")) : NaN;
  },
};
