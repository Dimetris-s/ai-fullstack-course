# CRM backend — архитектурные правила

Учебный проект: бэкенд CRM-системы. У него будут две точки входа:
- **чат-боты** (Telegram, позже Discord, Instagram и т. д.), через которые с нами общаются клиенты;
- **дашборд менеджеров** (SPA), который будет ходить в этот же бэкенд.

Проект растёт постепенно, неделя за неделей. Сейчас это **трёхслойная архитектура** — урезанная версия чистой архитектуры без dependency inversion и выделенных entities. Компромиссы осознанные: минимум абстракций, но с чётким разделением ответственности. Не закладывай архитектуру «на будущее» без явной просьбы.

## Структура

```
index.mjs                                    — точка входа: serve() + setWebhook + setMyCommands
token.mjs                                    — токен бота (в git не попадает, шаблон — token.example.mjs)
.env                                         — WEBHOOK_SECRET, PUBLIC_URL (в git не попадает, шаблон — .env.example)

presentation/telegram-webhook-server.mjs     — Hono-приложение, POST /telegram/webhook, проверка секрета
presentation/telegram-message-router.mjs     — разбор команд и вызов use cases
presentation/telegram-texts.mjs              — все тексты ответов и форматирование для Telegram

application/show-commands-use-case.mjs       — список команд бота
application/get-weather-use-case.mjs         — погода по городу или координатам
application/convert-currency-use-case.mjs    — конвертация валют
application/show-joke-use-case.mjs           — шутка по категории
application/show-dog-use-case.mjs            — случайное фото собаки

adapters/telegram-api-client.mjs             — Telegram Bot API
adapters/weather-api-client.mjs              — Open-Meteo (геокодинг + текущая погода), без ключа
adapters/frankfurter-api-client.mjs          — Frankfurter (курсы ЕЦБ), без ключа
adapters/joke-api-client.mjs                 — JokeAPI, без ключа
adapters/dog-api-client.mjs                  — Dog CEO, без ключа

docs/c4/                                     — C4-диаграммы (PlantUML + SVG), пересобрать: plantuml -tsvg docs/c4/*.puml
```

Запуск:
1. `cp token.example.mjs token.mjs` и вставить токен, `cp .env.example .env` и заполнить.
2. `npm run tunnel` — получить публичный адрес, вписать его в `PUBLIC_URL`.
3. `npm start`.

## Слои

### presentation
Точка входа внешних событий (сейчас Telegram webhook, позже HTTP API для дашборда).
- Разбирает входящие данные (команды, аргументы, геолокацию) и превращает их в простые параметры для use case.
- Превращает результат use case в ответ для канала: все тексты, эмодзи и HTML-разметка живут в `telegram-texts.mjs`.
- Отправляет ответ через adapter (`telegramApiClient.sendMessage`).
- Бизнес-логики здесь нет.

### application
Сценарии приложения (use cases). Один use case — один объект с методом `execute(params)`.
- Принимает простые данные, а не структуры Telegram.
- **Возвращает данные, а не текст** (`{ place, weather }`, `{ amount, from, to, result, rate }`). Ошибки сценария возвращаются как `{ error: "cityNotFound" }`, presentation сам решает, как их показать. Так те же use cases сможет вызвать дашборд.
- Для обращения к внешнему миру напрямую вызывает adapters.

### adapters
Обёртки над внешними системами.
- Единственное место, где известен формат внешнего API: URL, токены, имена полей (`chat_id`, `temperature_2m`, коды погоды WMO).
- Наружу отдаёт методы с camelCase-параметрами и нейтральные данные (например, `condition: "rain"` вместо WMO-кода).
- Если API ответил не 2xx или сеть недоступна — бросает `Error`. Ожидаемые «пустые» ответы (город не найден, нет такой категории шуток) возвращает как `null`, это не ошибка.
- Роутер ловит любые ошибки и отвечает пользователю понятным сообщением (`telegramTexts.error()`), бот не падает и не молчит.
- Ничего не импортирует из других слоёв.

## Направление зависимостей

```
presentation → application → adapters
presentation → adapters                       (отправка ответов)
index.mjs    → presentation, application, adapters   (сборка и старт)
```

- Импорты только сверху вниз, без циклов.

## Стиль кода

- **Никаких классов.** Каждый компонент — объектный литерал: `export const name = { ... }`.
- **Никакого DI.** Объекты импортируют друг друга напрямую.
- **Никаких entities и доменных моделей.** Между слоями — простые объекты.
- **Один объект — один файл.** Файлы в kebab-case, объект внутри — camelCase с тем же смыслом: `weather-api-client.mjs` → `weatherApiClient`.
- Именование по роли: `*-use-case` — application, `*-api-client` — adapters, `*-server` / `*-router` / `*-texts` — presentation.
- Константы объявляются в том файле, где используются. Секреты не хардкодятся: токен — в `token.mjs`, остальное — в `.env` через `process.env`.

## Как развивать проект

- **Новая команда бота:** адаптер в `adapters/` (если нужен новый API), use case в `application/`, текст в `telegram-texts.mjs`, ветка в `telegram-message-router.mjs`, строка в списке `showCommandsUseCase`, обновить `docs/c4/03-component.puml` и пересобрать SVG.
- **Новая внешняя система:** новый файл в `adapters/`, use case вызывает его напрямую.
- **Новый канал** (Discord, HTTP API дашборда): новые файлы в `presentation/`, которые вызывают те же use cases.
