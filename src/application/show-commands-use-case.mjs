import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { commandsPresenter } from '../presentation/commands-presenter.mjs';

const COMMANDS = [
  { command: "start", description: "Приветствие" },
  { command: "convert", description: "Конвертация валют: /convert 100 USD EUR" },
  { command: "weather", description: "Погода сейчас: /weather Минск" },
  { command: "joke", description: "Шутка: /joke или /joke programming" },
  { command: "dog", description: "Случайное фото собаки" },
  { command: "fact", description: "Случайный факт" },
];

export const showCommandsUseCase = {
  commands: COMMANDS,

  async execute({ chatId, firstName, isUnknownCommand = false }) {
    const text = isUnknownCommand
      ? commandsPresenter.unknownCommand()
      : commandsPresenter.greeting({ firstName });

    await telegramApiClient.sendMessage({ chatId, text });
  },
};
