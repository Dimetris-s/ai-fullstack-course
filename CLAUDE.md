# Telegram echo bot — архитектурные правила

Проект — учебный пример **трёхслойной архитектуры**. Это урезанная версия чистой архитектуры: dependency inversion и выделенных entities здесь нет. Цель — простота: минимум абстракций, но с чётким разделением ответственности.

## Структура

```
index.mjs                                — точка входа: поднимает HTTP-сервер (serve) и регистрирует webhook через adapter
presentation/telegramWebhookServer.mjs   — presentation-слой (Hono-приложение, webhook)
presentation/telegramPollingServer.mjs   — presentation-слой (polling, из урока 03, не используется)
application/echoMessageUseCase.mjs       — application-слой
adapters/telegramApiClient.mjs           — adapters-слой
```

Запуск: `npm start` (и `npm run tunnel` для публичного URL). Используются ES-модули (`.mjs`), встроенный `fetch` и `hono` + `@hono/node-server`.

## Слои

### presentation
Точка входа внешних событий в приложение. Здесь живут транспорт и цикл получения событий (polling, в будущем возможно webhook/HTTP), а также их состояние (например, `offset`) и логирование входящих данных.
- Фильтрует и разбирает входящие данные Telegram (например, пропускает обновления без текста).
- Превращает их в простые параметры (`{ chatId, text }`) и вызывает use case.
- Бизнес-логики здесь нет.

### application
Сценарии приложения (use cases). Один use case — один объект с методом `execute(params)`.
- Принимает простые данные, а не структуры Telegram (`update`, `message.chat.id` и т. п.).
- Содержит логику сценария (например, формирует текст ответа).
- Для обращения к внешнему миру напрямую вызывает adapter.

### adapters
Обёртки над внешними системами (Telegram Bot API, в будущем — БД, другие API).
- Единственное место, где известен формат внешнего API: URL, токены, имена полей вроде `chat_id`.
- Наружу отдаёт методы с camelCase-параметрами (`sendMessage({ chatId, text })`).
- Ничего не импортирует из других слоёв.

## Направление зависимостей

```
presentation → application → adapters
presentation → adapters   (допустимо, например getUpdates для polling)
index.mjs    → presentation, adapters   (сборка и старт: serve + setWebhook)
```

- Импорты идут только сверху вниз. Adapters не импортируют application и presentation, application не импортирует presentation.
- Циклических импортов быть не должно.

## Стиль кода

- **Никаких классов.** Каждый компонент — объектный литерал, созданный сразу и экспортированный: `export const name = { ... }`.
- **Никакого dependency inversion / DI.** Ни портов, ни интерфейсов, ни JSDoc-typedef для контрактов, ни передачи зависимостей через конструктор или параметры. Объекты импортируют друг друга напрямую и вызывают по имени.
- **Никаких выделенных entities и доменных моделей.** Между слоями передаются простые объекты (`{ chatId, text }`).
- **Один объект — один файл.** Имя файла совпадает с именем объекта (`echoMessageUseCase.mjs` → `echoMessageUseCase`).
- Константы (токен, интервалы) объявляются в том файле, где используются, а не в общем config.
- Именование по роли: `*UseCase` — application, `*ApiClient` / `*Client` — adapters, `*Server` — presentation.

## Как развивать проект

- **Новый сценарий** (например, команда `/start`): новый файл `application/<name>UseCase.mjs`, а маршрутизация к нему — в presentation.
- **Новая внешняя система** (БД, другое API): новый файл в `adapters/`, use case вызывает его напрямую.
- **Новый способ получать события** (например, webhook): новый файл в `presentation/`, который вызывает те же use cases.
- Не вводи новые слои, классы, DI-контейнеры или entities без явной просьбы.
