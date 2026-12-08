import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';
import { jokePresenter } from '../presentation/joke-presenter.mjs';

const DEFAULT_CATEGORY = "Any";

export const showJokeUseCase = {
  async execute({ chatId, category = DEFAULT_CATEGORY }) {
    if (category.includes(" ")) {
      await telegramApiClient.sendMessage({ chatId, text: jokePresenter.badRequest() });
      return;
    }

    let joke;
    try {
      joke = await jokeApiClient.getRandomJoke({ category });
    } catch (error) {
      console.error("JokeAPI request failed", error);
      await telegramApiClient.sendMessage({ chatId, text: jokePresenter.serviceUnavailable() });
      return;
    }

    const text = joke ? jokePresenter.joke(joke) : jokePresenter.categoryNotFound({ category });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
