import { config } from '../config.mjs';

const NO_MATCHING_JOKE_CODE = 106;

export const jokeApiClient = {
  async getRandomJoke({ category }) {
    const response = await fetch(`${config.jokeApiUrl}/joke/${encodeURIComponent(category)}?safe-mode`);
    const data = await response.json().catch(() => null);

    if (data?.error === true && data.code === NO_MATCHING_JOKE_CODE) return null;
    if (!response.ok || data?.error !== false) {
      throw new Error(`JokeAPI error ${response.status}: ${data?.message ?? "unexpected body"}`);
    }

    if (data.type === "single" && typeof data.joke === "string") {
      return { text: data.joke };
    }
    if (data.type === "twopart" && typeof data.setup === "string" && typeof data.delivery === "string") {
      return { setup: data.setup, delivery: data.delivery };
    }
    throw new Error(`JokeAPI unexpected joke format: type ${data.type}`);
  },
};
