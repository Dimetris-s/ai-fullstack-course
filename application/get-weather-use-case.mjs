import { weatherApiClient } from '../adapters/weather-api-client.mjs';

export const getWeatherUseCase = {
  async execute({ city, latitude, longitude }) {
    let place = null;

    if (city) {
      place = await weatherApiClient.findCity({ name: city });
      if (!place) return { error: "cityNotFound" };

      latitude = place.latitude;
      longitude = place.longitude;
    }

    const weather = await weatherApiClient.getCurrentWeather({ latitude, longitude });

    return { place, weather };
  },
};
