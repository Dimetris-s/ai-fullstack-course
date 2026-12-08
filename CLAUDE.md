# CRM backend — архитектурные правила

Учебный проект: бэкенд CRM-системы. У него будут две точки входа:
- **чат-боты** (Telegram, позже Discord, Instagram и т. д.), через которые с нами общаются клиенты;
- **дашборд менеджеров** (SPA), который будет ходить в этот же бэкенд.

Проект растёт постепенно, неделя за неделей. Сейчас это **трёхслойная архитектура** — урезанная версия чистой архитектуры без dependency inversion и выделенных entities. Компромиссы осознанные: минимум абстракций, но с чётким разделением ответственности. Не закладывай архитектуру «на будущее» без явной просьбы.

## Структура

```
src/index.mjs                                    — точка входа: serve() + setWebhook + setMyCommands
src/config.mjs                                   — объект config: все переменные окружения из process.env
.env                                             — TELEGRAM_TOKEN, WEATHER_API_KEY, WEBHOOK_SECRET, PUBLIC_URL, PORT (в git не попадает, шаблон — .env.example)

src/presentation/telegram-webhook-server.mjs     — Hono-приложение, POST /telegram/webhook, проверка секрета
src/presentation/telegram-message-router.mjs     — разбор команд и вызов use cases

src/application/telegram-texts.mjs               — все тексты ответов и форматирование для Telegram
src/application/show-commands-use-case.mjs       — приветствие / неизвестная команда + список команд бота
src/application/show-weather-use-case.mjs        — погода по городу
src/application/convert-currency-use-case.mjs    — конвертация валют: /convert <сумма> <из> <в>
src/application/show-joke-use-case.mjs           — шутка по категории
src/application/show-dog-use-case.mjs            — случайное фото собаки

src/adapters/telegram-api-client.mjs             — Telegram Bot API
src/adapters/weather-api-client.mjs              — WeatherAPI.com (текущая погода по городу), ключ в config.weatherApiKey
src/adapters/frankfurter-api-client.mjs          — Frankfurter (курсы ЕЦБ), без ключа
src/adapters/joke-api-client.mjs                 — JokeAPI, без ключа
src/adapters/dog-api-client.mjs                  — Dog CEO, без ключа

render.yaml                                      — Render Blueprint: web-сервис, env из Secret File /etc/secrets/.env, docs/ и *.md не триггерят деплой
docs/c4/                                         — C4-диаграммы (PlantUML + SVG), пересобрать: plantuml -tsvg docs/c4/*.puml
```

Запуск:
1. `cp .env.example .env` и заполнить.
2. `npm run tunnel` — получить публичный адрес, вписать его в `PUBLIC_URL`.
3. `npm start`.

## Слои

### presentation
Точка входа внешних событий (сейчас Telegram webhook, позже HTTP API для дашборда). По сути — роутер.
- Разбирает текст команды на именованные параметры, которые нужны конкретному use case: `{ chatId, city }`, `{ chatId, amount, from, to }`. Сумму превращает в число (`NaN`, если это не число), отсутствующий аргумент передаёт как `undefined`.
- Аргументы не валидирует: что сумма положительная, валюта существует, город указан — решает use case.
- Вызывает нужный use case и больше ничего не делает с результатом: ответ пользователю отправляет сам use case.
- Единственное, что presentation отправляет сам, — сообщение об ошибке, если use case бросил исключение (`telegramTexts.error()`).
- Бизнес-логики здесь нет.

### application
Сценарии приложения (use cases). Один use case — один объект с методом `execute(params)`.
- Принимает `chatId` и явные именованные параметры (`{ chatId, amount, from, to }`), а не структуры Telegram и не сырой массив `args`.
- **Проверяет контракт команды сам:** что все параметры переданы (не `undefined`), что сумма — положительное число, что валюта/город существуют. На любое нарушение отправляет пользователю понятную ошибку вместе с форматом команды (`telegramTexts.convertUsage()`).
- **Сам отправляет сообщения** через `telegramApiClient` — в том числе ответы на ошибки сценария (город не найден, неизвестная валюта). Отправка сообщений — такая же часть логики, как нотификации или публикация событий: одна команда может привести к сообщениям нескольким пользователям (рассылка, уведомление менеджера), и решать, кому и что отправить, должен сценарий, а не роутер.
- Тексты, эмодзи и HTML-разметка для Telegram живут в `application/telegram-texts.mjs`.
- Для обращения к внешнему миру напрямую вызывает adapters.
- Текущие use cases — сценарии для актора «клиент в Telegram-боте». Когда появится дашборд менеджеров, у него будут свои use cases (SRP: свой сценарий на каждого актора), а общая бизнес-логика, независимая от канала, будет вынесена из use cases отдельно. Заранее это не выносим.

### adapters
Обёртки над внешними системами.
- Единственное место, где известен формат внешнего API: URL, токены, имена полей (`chat_id`, `temp_c`, коды погоды WeatherAPI).
- Наружу отдаёт методы с camelCase-параметрами и нейтральные данные (например, `condition: "rain"` вместо кода 1183).
- Если API ответил не 2xx или сеть недоступна — бросает `Error`. Ожидаемые «пустые» ответы (город не найден, нет такой категории шуток) возвращает как `null`, это не ошибка.
- Роутер ловит любые ошибки (из adapters и use cases) и отвечает пользователю понятным сообщением (`telegramTexts.error()`), бот не падает и не молчит.
- Ничего не импортирует из других слоёв.

## Направление зависимостей

```
presentation → application → adapters
presentation → adapters                       (только сообщение об ошибке)
index.mjs    → presentation, application, adapters   (сборка и старт)
```

- Импорты только сверху вниз, без циклов.

## Стиль кода

- **Никаких классов.** Каждый компонент — объектный литерал: `export const name = { ... }`.
- **Никакого DI.** Объекты импортируют друг друга напрямую.
- **Никаких entities и доменных моделей.** Между слоями — простые объекты.
- **Никаких комментариев.** Код должен быть понятен из имён и структуры. Если без комментария непонятно — переименуй или упрости код, а не поясняй его. Комментарии засоряют контекст, устаревают и врут.
- **Один объект — один файл.** Файлы в kebab-case, объект внутри — camelCase с тем же смыслом: `weather-api-client.mjs` → `weatherApiClient`.
- Именование по роли: `*-use-case` / `*-texts` — application, `*-api-client` — adapters, `*-server` / `*-router` — presentation.
- Константы объявляются в том файле, где используются. Секреты не хардкодятся: все переменные окружения лежат в `.env`, читаются только в `config.mjs`, остальной код импортирует объект `config`, а не обращается к `process.env`.

## Как развивать проект

- **Новая команда бота:** адаптер в `adapters/` (если нужен новый API), use case в `application/` (сам отправляет ответ), текст в `application/telegram-texts.mjs`, ветка в `telegram-message-router.mjs`, строка в списке `showCommandsUseCase`, обновить `docs/c4/03-component.puml` и пересобрать SVG.
- **Новая внешняя система:** новый файл в `adapters/`, use case вызывает его напрямую.
- **Новый канал** (Discord, HTTP API дашборда): новые файлы в `presentation/` и свои use cases под этого актора. Повторяющуюся бизнес-логику при этом выносим из use cases так, чтобы она не зависела от канала.
