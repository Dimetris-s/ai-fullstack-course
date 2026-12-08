import { config } from '../config.mjs';

const SUCCESS_STATUS = "success";

export const dogApiClient = {
  async getRandomImage() {
    const response = await fetch(`${config.dogApiUrl}/breeds/image/random`);
    if (!response.ok) throw new Error(`Dog CEO error ${response.status}`);

    const data = await response.json().catch(() => null);
    if (data?.status !== SUCCESS_STATUS || typeof data.message !== "string") {
      throw new Error(`Dog CEO unexpected response: status ${data?.status}`);
    }

    return { imageUrl: data.message };
  },
};
