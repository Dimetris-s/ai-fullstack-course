import { dogApiClient } from '../adapters/dog-api-client.mjs';

export const showDogUseCase = {
  async execute() {
    return dogApiClient.getRandomImage();
  },
};
