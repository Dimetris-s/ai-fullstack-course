import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { telegramTexts } from './telegram-texts.mjs';

const COMMANDS = [
  { command: "start", description: "Приветствие и список команд" },
  { command: "convert", description: "Конвертация валют: /convert 100 EUR USD" },
  { command: "weather", description: "Погода в городе: /weather Минск" },
  { command: "joke", description: "Случайная шутка: /joke или /joke programming" },
  { command: "dog", description: "Случайное фото собаки" },
];

export const showCommandsUseCase = {
  commands: COMMANDS,

  async execute({ chatId, firstName, isUnknownCommand = false }) {
    const text = isUnknownCommand
      ? telegramTexts.unknownCommand({ commands: COMMANDS })
      : telegramTexts.greeting({ firstName, commands: COMMANDS });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
