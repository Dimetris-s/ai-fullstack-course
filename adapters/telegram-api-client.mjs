import { TELEGRAM_TOKEN } from '../token.mjs';

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  async call(method, body) {
    const response = await fetch(`${this.baseUrl}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return response.json();
  },

  async sendMessage({ chatId, text, keyboard, removeKeyboard }) {
    const body = { chat_id: chatId, text, parse_mode: "HTML" };

    if (keyboard) {
      body.reply_markup = {
        keyboard: keyboard.map((row) =>
          row.map((button) => ({ text: button.text, request_location: button.requestLocation })),
        ),
        resize_keyboard: true,
        one_time_keyboard: true,
      };
    } else if (removeKeyboard) {
      body.reply_markup = { remove_keyboard: true };
    }

    await this.call("sendMessage", body);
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
