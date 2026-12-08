import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { dogApiClient } from '../adapters/dog-api-client.mjs';
import { dogPresenter } from '../presentation/dog-presenter.mjs';

export const showDogUseCase = {
  async execute({ chatId }) {
    let imageUrl;
    try {
      ({ imageUrl } = await dogApiClient.getRandomImage());
    } catch (error) {
      console.error("Dog CEO request failed", error);
      await telegramApiClient.sendMessage({ chatId, text: dogPresenter.serviceUnavailable() });
      return;
    }

    try {
      await telegramApiClient.sendPhoto({ chatId, photoUrl: imageUrl });
    } catch (error) {
      console.error("sendPhoto failed", error);
      await telegramApiClient.sendMessage({ chatId, text: dogPresenter.photoSendFailed() });
    }
  },
};
