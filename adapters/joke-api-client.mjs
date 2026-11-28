const JOKE_API_URL = "https://v2.jokeapi.dev";
const NO_MATCHING_JOKE_CODE = 106;

export const jokeApiClient = {
  async getRandomJoke({ category }) {
    const response = await fetch(`${JOKE_API_URL}/joke/${encodeURIComponent(category)}?safe-mode`);
    // На несуществующую категорию API отвечает 400 с JSON, поэтому статус проверяем после разбора тела.
    const data = await response.json().catch(() => null);

    if (data?.error && data.code === NO_MATCHING_JOKE_CODE) return null;
    if (!response.ok || !data || data.error) throw new Error(`JokeAPI error ${response.status}`);

    if (data.type === "twopart") {
      return { category: data.category, setup: data.setup, delivery: data.delivery };
    }
    return { category: data.category, text: data.joke };
  },

  async getCategories() {
    const response = await fetch(`${JOKE_API_URL}/categories`);
    if (!response.ok) throw new Error(`JokeAPI error ${response.status}`);

    const data = await response.json();
    return data.categories;
  },
};
