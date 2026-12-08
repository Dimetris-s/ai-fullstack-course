import { config } from '../config.mjs';

const FACT_LANGUAGE = "en";

export const factApiClient = {
  async getRandomFact() {
    const params = new URLSearchParams({ language: FACT_LANGUAGE });
    const response = await fetch(`${config.factApiUrl}/facts/random?${params}`);
    if (!response.ok) throw new Error(`Useless Facts error ${response.status}`);

    const data = await response.json().catch(() => null);
    if (typeof data?.text !== "string") throw new Error("Useless Facts unexpected response: no text");

    return { text: data.text };
  },
};
