# CRM backend — Telegram-бот (week 1)

Telegram-бот на Node.js и Hono с трёхслойной архитектурой: `presentation → application → adapters`.
Это первая точка входа будущей CRM: клиенты общаются с бизнесом через чат-ботов.

## Команды

| Команда | Что делает | API |
|---|---|---|
| `/start` | Приветствие и список команд | — |
| `/convert 100 EUR USD` | Конвертация суммы из одной валюты в другую по курсу ЕЦБ | [Frankfurter](https://frankfurter.dev) |
| `/weather Минск` | Текущая погода в городе | [WeatherAPI.com](https://www.weatherapi.com) |
| `/joke`, `/joke programming` ⭐ | Случайная шутка, можно указать категорию | [JokeAPI](https://v2.jokeapi.dev) |
| `/dog` ⭐ | Случайное фото собаки | [Dog CEO](https://dog.ceo/dog-api/) |

Все API бесплатные. Ключ нужен только для WeatherAPI.com (бесплатный, выдаётся при регистрации).

- `/weather` и `/convert` проверяют формат команды. Если не хватает аргументов, сумма не число или город/валюта не найдены, бот объясняет ошибку и показывает правильный формат.
- ⭐ `/joke` и `/dog` — дополнительные команды на API без ключа. Они нужны, чтобы разрядить общение с ботом: клиент, который ждёт ответа менеджера, может получить шутку или фото собаки.
- `/joke` поддерживает оба формата JokeAPI: `single` (одна строка) и `twopart` (вопрос + ответ, ответ спрятан под спойлер).
- Неверная категория (`/joke abracadabra`) → бот отвечает списком доступных категорий.
- Если внешний API не ответил (сеть, статус не 2xx) → бот пишет «Сервис сейчас не отвечает…» и продолжает работать.

## Скриншоты

`/start` — приветствие и список команд:

![Диалог с ботом: /start](docs/screenshots/start.png)

`/weather`: без города, реальный город и бессмыслица, которую WeatherAPI не распознал:

![Диалог с ботом: /weather](docs/screenshots/weather.png)

`/convert`: успешная конвертация и ошибки контракта — не хватает аргументов, сумма не число:

![Диалог с ботом: /convert](docs/screenshots/convert.png)

⭐ `/joke` с категориями (`Pun`, `misc`, `christmas`), `/dog` и `/joke` без аргумента. Ответ на двухчастную шутку спрятан под спойлер:

![Диалог с ботом: /joke и /dog](docs/screenshots/joke.jpg)

## Запуск

```bash
npm install
cp token.example.mjs token.mjs   # вставить токен от @BotFather и ключ WeatherAPI.com
cp .env.example .env             # WEBHOOK_SECRET — любая строка, PUBLIC_URL — адрес тоннеля
npm run tunnel                   # в отдельном терминале, адрес вписать в PUBLIC_URL
npm start
```

`token.mjs` и `.env` в git не попадают.

## Архитектура

```
presentation/   Hono webhook, роутер команд
application/    use cases — сами отправляют ответ в Telegram; тексты для Telegram
adapters/       клиенты внешних API: Telegram, WeatherAPI.com, Frankfurter, JokeAPI, Dog CEO
```

Presentation — только роутер: разбирает команду и вызывает use case. Отправка сообщений — часть сценария,
поэтому её делает use case: одна команда может привести к сообщениям нескольким пользователям (рассылка,
уведомление менеджера). Для будущего дашборда менеджеров будут свои use cases, а общая логика вынесется отдельно.

C4-диаграммы (PlantUML + SVG) — в [`docs/c4`](docs/c4):
[контекст](docs/c4/01-context.svg), [контейнеры](docs/c4/02-container.svg),
[компоненты](docs/c4/03-component.svg), [deployment](docs/c4/04-deployment.svg).
