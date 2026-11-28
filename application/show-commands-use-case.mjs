const COMMANDS = [
  { command: "start", description: "Приветствие и список команд" },
  { command: "convert", description: "Конвертация валюты: /convert 100 USD EUR" },
  { command: "weather", description: "Погода: /weather Berlin или геолокация" },
  { command: "joke", description: "Случайная шутка: /joke или /joke programming" },
  { command: "dog", description: "Случайное фото собаки" },
];

export const showCommandsUseCase = {
  execute() {
    return COMMANDS;
  },
};
