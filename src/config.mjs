const REQUIRED_ENV = {
  telegramToken: "TELEGRAM_TOKEN",
  weatherApiKey: "WEATHER_API_KEY",
  webhookSecret: "WEBHOOK_SECRET",
  publicUrl: "PUBLIC_URL",
};

const OPTIONAL_ENV = {
  port: { envName: "PORT", defaultValue: "3002" },
  jokeApiUrl: { envName: "JOKE_API_URL", defaultValue: "https://v2.jokeapi.dev" },
  dogApiUrl: { envName: "DOG_API_URL", defaultValue: "https://dog.ceo/api" },
  factApiUrl: { envName: "FACT_API_URL", defaultValue: "https://uselessfacts.jsph.pl/api/v2" },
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

const optionalValues = Object.fromEntries(
  Object.entries(OPTIONAL_ENV).map(([key, { envName, defaultValue }]) => [key, process.env[envName] || defaultValue]),
);

export const config = {
  ...Object.fromEntries(Object.entries(REQUIRED_ENV).map(([key, envName]) => [key, process.env[envName]])),
  ...optionalValues,
  port: Number(optionalValues.port),
};
