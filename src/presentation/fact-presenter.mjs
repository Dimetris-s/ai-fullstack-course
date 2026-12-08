import { telegramFormat } from './telegram-format.mjs';

export const factPresenter = {
  fact({ text }) {
    return `💡 ${telegramFormat.escapeHtml(text)}`;
  },

  serviceUnavailable() {
    return "⚠️ Сервис фактов сейчас недоступен, попробуй позже.";
  },
};
