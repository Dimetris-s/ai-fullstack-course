import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';
import { weatherPresenter } from '../presentation/weather-presenter.mjs';

export const showWeatherUseCase = {
  async execute({ chatId, city }) {
    if (!city) {
      await telegramApiClient.sendMessage({ chatId, text: weatherPresenter.missingLocation() });
      return;
    }

    const result = await weatherApiClient.getCurrentWeather({ location: city });

    const text = result ? weatherPresenter.weather(result) : weatherPresenter.locationNotFound({ location: city });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
