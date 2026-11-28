import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { showCommandsUseCase } from '../application/show-commands-use-case.mjs';
import { getWeatherUseCase } from '../application/get-weather-use-case.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { showJokeUseCase } from '../application/show-joke-use-case.mjs';
import { showDogUseCase } from '../application/show-dog-use-case.mjs';
import { telegramTexts } from './telegram-texts.mjs';

export const telegramMessageRouter = {
  async route(message) {
    const chatId = message.chat.id;

    try {
      if (message.location) {
        await this.handleWeather({ chatId, location: message.location });
        return;
      }

      if (!message.text) return;

      const [commandWithBot, ...args] = message.text.trim().split(/\s+/);
      const command = commandWithBot.startsWith("/")
        ? commandWithBot.slice(1).split("@")[0].toLowerCase()
        : null;

      switch (command) {
        case "start":
          await this.handleStart({ chatId, firstName: message.from?.first_name });
          break;
        case "weather":
          await this.handleWeather({ chatId, city: args.join(" ") });
          break;
        case "convert":
          await this.handleConvert({ chatId, args });
          break;
        case "joke":
          await this.handleJoke({ chatId, category: args.join("") });
          break;
        case "dog":
          await this.handleDog({ chatId });
          break;
        default:
          await this.handleUnknown({ chatId });
      }
    } catch (error) {
      console.error("Failed to handle message", error);
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.error() });
    }
  },

  async handleStart({ chatId, firstName }) {
    const commands = showCommandsUseCase.execute();
    await telegramApiClient.sendMessage({ chatId, text: telegramTexts.greeting({ firstName, commands }) });
  },

  async handleUnknown({ chatId }) {
    const commands = showCommandsUseCase.execute();
    await telegramApiClient.sendMessage({ chatId, text: telegramTexts.unknownCommand({ commands }) });
  },

  async handleWeather({ chatId, city, location }) {
    if (!city && !location) {
      await telegramApiClient.sendMessage({
        chatId,
        text: telegramTexts.askLocation(),
        keyboard: [[{ text: telegramTexts.locationButton, requestLocation: true }]],
      });
      return;
    }

    const result = await getWeatherUseCase.execute(
      location ? { latitude: location.latitude, longitude: location.longitude } : { city },
    );

    const text = result.error === "cityNotFound"
      ? telegramTexts.cityNotFound({ city })
      : telegramTexts.weather(result);

    await telegramApiClient.sendMessage({ chatId, text, removeKeyboard: true });
  },

  async handleConvert({ chatId, args }) {
    if (args.length !== 3) {
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.convertUsage() });
      return;
    }

    const [amountText, from, to] = args;
    const result = await convertCurrencyUseCase.execute({
      amount: Number(amountText.replace(",", ".")),
      from,
      to,
    });

    const textByError = {
      invalidAmount: () => telegramTexts.invalidAmount(),
      unknownCurrency: () => telegramTexts.unknownCurrency(result),
    };
    const text = result.error ? textByError[result.error]() : telegramTexts.conversion(result);

    await telegramApiClient.sendMessage({ chatId, text });
  },

  async handleJoke({ chatId, category }) {
    const result = await showJokeUseCase.execute({ category });

    const text = result.error === "unknownCategory"
      ? telegramTexts.unknownJokeCategory({ category, categories: result.categories })
      : telegramTexts.joke(result);

    await telegramApiClient.sendMessage({ chatId, text });
  },

  async handleDog({ chatId }) {
    const { imageUrl } = await showDogUseCase.execute();
    await telegramApiClient.sendPhoto({ chatId, photoUrl: imageUrl, caption: telegramTexts.dogCaption() });
  },
};
