const DOG_API_URL = "https://dog.ceo/api";

export const dogApiClient = {
  async getRandomImage() {
    const response = await fetch(`${DOG_API_URL}/breeds/image/random`);
    if (!response.ok) throw new Error(`Dog CEO error ${response.status}`);

    const data = await response.json();
    return { imageUrl: data.message };
  },
};
