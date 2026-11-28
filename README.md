# CRM backend — Telegram-бот (week 1)

Telegram-бот на Node.js и Hono с трёхслойной архитектурой: `presentation → application → adapters`.
Это первая точка входа будущей CRM: клиенты общаются с бизнесом через чат-ботов.

## Команды

| Команда | Что делает | API |
|---|---|---|
| `/start` | Приветствие и список команд | — |
| `/convert 100 USD EUR` | Конвертация валюты по курсу ЕЦБ | [Frankfurter](https://frankfurter.dev) |
| `/weather Berlin` | Текущая погода в городе | [Open-Meteo](https://open-meteo.com) |
| `/weather` | Кнопка «отправить геолокацию» (только мобильный Telegram) | Open-Meteo |
| `/joke`, `/joke programming` | Случайная шутка, можно указать категорию | [JokeAPI](https://v2.jokeapi.dev) |
| `/dog` ⭐ | Случайное фото собаки | [Dog CEO](https://dog.ceo/dog-api/) |

Все API бесплатные и без ключей.

- `/joke` поддерживает оба формата JokeAPI: `single` (одна строка) и `twopart` (вопрос + ответ, ответ спрятан под спойлер).
- Неверная категория (`/joke abracadabra`) → бот отвечает списком доступных категорий.
- Если внешний API не ответил (сеть, статус не 2xx) → бот пишет «Сервис сейчас не отвечает…» и продолжает работать.

## Скриншоты

`/joke` с категориями (`Pun`, `misc`, `christmas`), `/dog` и `/joke` без аргумента. Ответ на двухчастную шутку спрятан под спойлер:

![Диалог с ботом: /joke и /dog](docs/screenshots/joke.jpg)

## Запуск

```bash
npm install
cp token.example.mjs token.mjs   # вставить токен от @BotFather
cp .env.example .env             # WEBHOOK_SECRET — любая строка, PUBLIC_URL — адрес тоннеля
npm run tunnel                   # в отдельном терминале, адрес вписать в PUBLIC_URL
npm start
```

`token.mjs` и `.env` в git не попадают.

## Архитектура

```
presentation/   Hono webhook, роутер команд, тексты для Telegram
application/    use cases — возвращают данные, а не текст
adapters/       клиенты внешних API: Telegram, Open-Meteo, Frankfurter, JokeAPI, Dog CEO
```

Отличие от образца из урока: use cases не отправляют сообщения сами, а возвращают данные
(`{ setup, delivery }`, `{ imageUrl }`), а текст и отправку делает presentation.
Так use cases не зависят от Telegram и их сможет вызвать будущий дашборд менеджеров.

C4-диаграммы (PlantUML + SVG) — в [`docs/c4`](docs/c4):
[контекст](docs/c4/01-context.svg), [контейнеры](docs/c4/02-container.svg),
[компоненты](docs/c4/03-component.svg), [deployment](docs/c4/04-deployment.svg).
