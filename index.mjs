import { serve } from "@hono/node-server";
import { telegramApiClient } from './adapters/telegram-api-client.mjs';
import { showCommandsUseCase } from './application/show-commands-use-case.mjs';
import { telegramWebhookServer } from './presentation/telegram-webhook-server.mjs';

const PORT = Number(process.env.PORT ?? 3002);
const PUBLIC_URL = process.env.PUBLIC_URL;

serve({ fetch: telegramWebhookServer.app.fetch, port: PORT }, async (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);

  const webhookUrl = `${PUBLIC_URL}${telegramWebhookServer.webhookPath}`;
  const webhookResult = await telegramApiClient.setWebhook({
    url: webhookUrl,
    secretToken: telegramWebhookServer.webhookSecret,
  });
  console.log(`setWebhook ${webhookUrl}:`, webhookResult);

  const commandsResult = await telegramApiClient.setMyCommands({ commands: showCommandsUseCase.execute() });
  console.log("setMyCommands:", commandsResult);
});
