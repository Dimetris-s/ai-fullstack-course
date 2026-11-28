import { Hono } from "hono";
import { telegramMessageRouter } from './telegram-message-router.mjs';

const WEBHOOK_PATH = "/telegram/webhook";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

const app = new Hono();

app.post(WEBHOOK_PATH, async (c) => {
  if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
    return c.json({ error: "Invalid secret token" }, 401);
  }

  const update = await c.req.json();
  console.log(JSON.stringify(update, null, 2));

  if (update.message) {
    await telegramMessageRouter.route(update.message);
  }

  return c.text("ok");
});

app.notFound((c) => c.json({ message: "Not Found ☕️", code: "404" }, 404));

export const telegramWebhookServer = {
  app,
  webhookPath: WEBHOOK_PATH,
  webhookSecret: WEBHOOK_SECRET,
};
