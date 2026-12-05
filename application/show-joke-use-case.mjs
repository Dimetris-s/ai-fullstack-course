import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';
import { telegramTexts } from './telegram-texts.mjs';

const DEFAULT_CATEGORY = "Any";

export const showJokeUseCase = {
  async execute({ chatId, category }) {
    const joke = await jokeApiClient.getRandomJoke({ category: category || DEFAULT_CATEGORY });

    if (!joke) {
      const categories = await jokeApiClient.getCategories();
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.unknownJokeCategory({ category, categories }) });
      return;
    }

    await telegramApiClient.sendMessage({ chatId, text: telegramTexts.joke(joke) });
  },
};
