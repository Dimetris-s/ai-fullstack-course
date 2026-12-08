import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { dogApiClient } from '../adapters/dog-api-client.mjs';
import { telegramTexts } from './telegram-texts.mjs';

export const showDogUseCase = {
  async execute({ chatId }) {
    const { imageUrl } = await dogApiClient.getRandomImage();
    await telegramApiClient.sendPhoto({ chatId, photoUrl: imageUrl, caption: telegramTexts.dogCaption() });
  },
};
