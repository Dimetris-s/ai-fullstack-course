import { telegramFormat } from './telegram-format.mjs';

const { escapeHtml } = telegramFormat;

export const jokePresenter = {
  usage() {
    return escapeHtml("Формат: /joke или /joke <категория>\nНапример: /joke programming");
  },

  joke({ text, setup, delivery }) {
    const body = setup ? `${setup}\n\n${delivery}` : text;
    return `😄 ${escapeHtml(body)}`;
  },

  badRequest() {
    return `🤔 Не понял запрос.\n${this.usage()}`;
  },

  categoryNotFound({ category }) {
    return `❌ Не нашёл шуток в категории «${escapeHtml(category)}».\n${this.usage()}`;
  },

  serviceUnavailable() {
    return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
  },
};
