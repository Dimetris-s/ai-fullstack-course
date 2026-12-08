import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';
import { telegramTexts } from './telegram-texts.mjs';

export const showWeatherUseCase = {
  async execute({ chatId, city }) {
    if (!city) {
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.weatherMissingLocation() });
      return;
    }

    const result = await weatherApiClient.getCurrentWeather({ location: city });

    const text = result ? telegramTexts.weather(result) : telegramTexts.locationNotFound({ location: city });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
