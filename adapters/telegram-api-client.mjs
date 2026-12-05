import { TELEGRAM_TOKEN } from '../token.mjs';

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  async call(method, body) {
    const response = await fetch(`${this.baseUrl}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(`Telegram ${method} error ${response.status}: ${data?.description ?? "no body"}`);

    return data;
  },

  async sendMessage({ chatId, text }) {
    await this.call("sendMessage", { chat_id: chatId, text, parse_mode: "HTML" });
  },

  async sendPhoto({ chatId, photoUrl, caption }) {
    await this.call("sendPhoto", { chat_id: chatId, photo: photoUrl, caption, parse_mode: "HTML" });
  },

  async setWebhook({ url, secretToken }) {
    return this.call("setWebhook", { url, secret_token: secretToken });
  },

  async setMyCommands({ commands }) {
    return this.call("setMyCommands", { commands });
  },
};
