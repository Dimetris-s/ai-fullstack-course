import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { factApiClient } from '../adapters/fact-api-client.mjs';
import { factPresenter } from '../presentation/fact-presenter.mjs';

export const showFactUseCase = {
  async execute({ chatId }) {
    let fact;
    try {
      fact = await factApiClient.getRandomFact();
    } catch (error) {
      console.error("Useless Facts request failed", error);
      await telegramApiClient.sendMessage({ chatId, text: factPresenter.serviceUnavailable() });
      return;
    }

    await telegramApiClient.sendMessage({ chatId, text: factPresenter.fact(fact) });
  },
};
