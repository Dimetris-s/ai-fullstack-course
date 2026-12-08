import { serve } from "@hono/node-server";
import { config } from './config.mjs';
import { telegramApiClient } from './adapters/telegram-api-client.mjs';
import { showCommandsUseCase } from './application/show-commands-use-case.mjs';
import { telegramWebhookServer } from './presentation/telegram-webhook-server.mjs';

serve({ fetch: telegramWebhookServer.app.fetch, port: config.port }, async (info) => {
  console.log(`Server is running on http://localhost:${info.port}`);

  const webhookUrl = `${config.publicUrl}${telegramWebhookServer.webhookPath}`;
  const webhookResult = await telegramApiClient.setWebhook({
    url: webhookUrl,
    secretToken: config.webhookSecret,
  });
  console.log(`setWebhook ${webhookUrl}:`, webhookResult);

  const commandsResult = await telegramApiClient.setMyCommands({ commands: showCommandsUseCase.commands });
  console.log("setMyCommands:", commandsResult);
});
