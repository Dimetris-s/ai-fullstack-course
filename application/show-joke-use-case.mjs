import { jokeApiClient } from '../adapters/joke-api-client.mjs';

const DEFAULT_CATEGORY = "Any";

export const showJokeUseCase = {
  async execute({ category }) {
    const joke = await jokeApiClient.getRandomJoke({ category: category || DEFAULT_CATEGORY });

    if (!joke) {
      const categories = await jokeApiClient.getCategories();
      return { error: "unknownCategory", categories };
    }

    return joke;
  },
};
