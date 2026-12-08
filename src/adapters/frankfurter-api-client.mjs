const FRANKFURTER_URL = "https://api.frankfurter.dev/v1";

export const frankfurterApiClient = {
  async getCurrencies() {
    const response = await fetch(`${FRANKFURTER_URL}/currencies`);
    if (!response.ok) throw new Error(`Frankfurter error ${response.status}`);

    const data = await response.json();
    return Object.keys(data);
  },

  async convert({ amount, from, to }) {
    const params = new URLSearchParams({ amount: String(amount), base: from, symbols: to });
    const response = await fetch(`${FRANKFURTER_URL}/latest?${params}`);
    if (!response.ok) throw new Error(`Frankfurter error ${response.status}`);

    const data = await response.json();

    return {
      amount: data.amount,
      from: data.base,
      to,
      result: data.rates[to],
      date: data.date,
    };
  },
};
