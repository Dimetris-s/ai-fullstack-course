const REQUIRED_ENV = {
  telegramToken: "TELEGRAM_TOKEN",
  weatherApiKey: "WEATHER_API_KEY",
  webhookSecret: "WEBHOOK_SECRET",
  publicUrl: "PUBLIC_URL",
};

const missing = Object.entries(REQUIRED_ENV)
  .filter(([, envName]) => !process.env[envName])
  .map(([key, envName]) => `${envName} (config.${key})`);

if (missing.length > 0) {
  throw new Error(
    `Не заданы обязательные переменные окружения: ${missing.join(", ")}. ` +
      `Заполни их в .env (шаблон — .env.example) и запусти через npm start.`,
  );
}

export const config = {
  ...Object.fromEntries(Object.entries(REQUIRED_ENV).map(([key, envName]) => [key, process.env[envName]])),
  port: Number(process.env.PORT || 3002),
};
