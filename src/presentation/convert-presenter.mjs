import { telegramFormat } from './telegram-format.mjs';

const { escapeHtml, formatNumber } = telegramFormat;

export const convertPresenter = {
  usage() {
    return "Формат: <code>/convert сумма из_валюты в_валюту</code>, например <code>/convert 100 EUR USD</code>.";
  },

  wrongArgs() {
    return `😕 Нужно три значения: сумма и две валюты.\n${this.usage()}`;
  },

  invalidAmount() {
    return `😕 Сумма должна быть положительным числом, например <code>100</code> или <code>12.5</code>.\n${this.usage()}`;
  },

  unknownCurrency({ unknown, currencies }) {
    return [
      `😕 Не знаю валюту: <code>${escapeHtml(unknown.join(" "))}</code>.`,
      `Доступны: <code>${currencies.join(" ")}</code>`,
      this.usage(),
    ].join("\n");
  },

  conversion({ amount, from, to, result, rate, date }) {
    const lines = [
      `💱 <b>${formatNumber(amount)} ${from} = ${formatNumber(result)} ${to}</b>`,
      `Курс: 1 ${from} = ${formatNumber(rate)} ${to}`,
    ];
    if (date) lines.push(`Данные ЕЦБ на ${date}`);
    return lines.join("\n");
  },
};
