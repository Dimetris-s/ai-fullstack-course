import { frankfurterApiClient } from '../adapters/frankfurter-api-client.mjs';

export const convertCurrencyUseCase = {
  async execute({ amount, from, to }) {
    if (!Number.isFinite(amount) || amount <= 0) return { error: "invalidAmount" };

    from = from.toUpperCase();
    to = to.toUpperCase();

    const currencies = await frankfurterApiClient.getCurrencies();
    if (!currencies.includes(from) || !currencies.includes(to)) {
      return { error: "unknownCurrency", currencies };
    }

    if (from === to) return { amount, from, to, result: amount, rate: 1, date: null };

    const conversion = await frankfurterApiClient.convert({ amount, from, to });

    return { ...conversion, rate: conversion.result / conversion.amount };
  },
};
