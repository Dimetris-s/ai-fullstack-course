const COMMANDS = [
  { command: "start", description: "Приветствие и список команд" },
  { command: "convert", description: "Конвертация валюты: /convert 100 USD EUR" },
  { command: "weather", description: "Погода: /weather Berlin или геолокация" },
];

export const showCommandsUseCase = {
  execute() {
    return COMMANDS;
  },
};
