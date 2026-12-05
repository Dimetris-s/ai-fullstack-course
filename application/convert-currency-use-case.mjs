import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { frankfurterApiClient } from '../adapters/frankfurter-api-client.mjs';
import { telegramTexts } from './telegram-texts.mjs';

export const convertCurrencyUseCase = {
  async execute({ chatId, amount, from, to }) {
    if (amount === undefined || !from || !to) {
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.convertWrongArgs() });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.invalidAmount() });
      return;
    }

    from = from.toUpperCase();
    to = to.toUpperCase();

    const currencies = await frankfurterApiClient.getCurrencies();
    const unknown = [from, to].filter((currency) => !currencies.includes(currency));
    if (unknown.length > 0) {
      await telegramApiClient.sendMessage({ chatId, text: telegramTexts.unknownCurrency({ unknown, currencies }) });
      return;
    }

    const conversion = from === to
      ? { amount, from, to, result: amount, date: null }
      : await frankfurterApiClient.convert({ amount, from, to });

    const text = telegramTexts.conversion({ ...conversion, rate: conversion.result / conversion.amount });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
