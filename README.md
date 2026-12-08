# CRM backend — Telegram-бот (week 2)

Telegram-бот на Node.js и Hono с трёхслойной архитектурой: `presentation → application → adapters`.
Это первая точка входа будущей CRM: клиенты общаются с бизнесом через чат-ботов.

## Команды

| Команда | Что делает | API |
|---|---|---|
| `/start` | Приветствие с примерами команд | — |
| `/convert 100 USD EUR` | Конвертация суммы по курсу ЕЦБ | [Frankfurter](https://frankfurter.dev) |
| `/weather Минск` | Текущая погода в городе | [WeatherAPI.com](https://www.weatherapi.com) |
| `/joke`, `/joke programming` | Случайная безопасная шутка, можно указать категорию | [JokeAPI](https://v2.jokeapi.dev) |
| `/dog` | Случайное фото собаки картинкой | [Dog CEO](https://dog.ceo/dog-api/) |
| `/fact` ⭐ | Случайный факт на английском | [Useless Facts](https://uselessfacts.jsph.pl/) |
| любое другое сообщение | «Рад буду помочь, выбери команду:» и список команд | — |

Ключ нужен только для WeatherAPI.com (бесплатный, выдаётся при регистрации).
Требования к `/joke`, `/dog` и `/fact` — в [`docs/specs`](docs/specs). ⭐ `/fact` — дополнительная команда, её спецификацию по образцу бизнес-спек написал разработчик.

## Запуск локально

```bash
npm install
cp .env.example .env             # заполнить, см. «Конфигурация»
npm run tunnel                   # в отдельном терминале, адрес вписать в PUBLIC_URL
npm start
```

## Конфигурация

Все настройки читаются из переменных окружения в `src/config.mjs`. `npm start` загружает `.env`, затем `.env.local` (если есть, его значения важнее). Оба файла в git не попадают, шаблон — `.env.example`.

| Переменная | Обязательная | Что это |
|---|---|---|
| `TELEGRAM_TOKEN` | да | токен бота от @BotFather |
| `WEATHER_API_KEY` | да | ключ WeatherAPI.com |
| `WEBHOOK_SECRET` | да | любая строка, Telegram присылает её в заголовке webhook |
| `PUBLIC_URL` | да | публичный адрес бэкенда, на него ставится webhook |
| `PORT` | нет, `3002` | порт HTTP-сервера |
| `JOKE_API_URL` | нет, `https://v2.jokeapi.dev` | адрес JokeAPI |
| `DOG_API_URL` | нет, `https://dog.ceo/api` | адрес Dog CEO |
| `FACT_API_URL` | нет, `https://uselessfacts.jsph.pl/api/v2` | адрес Useless Facts |

Без обязательной переменной приложение падает на старте и пишет, какой не хватает.

## Деплой

Render по [`render.yaml`](render.yaml):
- web-сервис, `npm ci`, старт `node --env-file=/etc/secrets/.env src/index.mjs`;
- секреты лежат в Render Secret File `/etc/secrets/.env`, не в репозитории; `PUBLIC_URL` — адрес сервиса на Render;
- health check — `GET /health`, отвечает `200 {"status":"ok"}`;
- изменения только в `docs/**` и `*.md` деплой не запускают.

## Архитектура и документация

```
src/presentation/   Hono webhook и /health, роутер команд, presenter'ы (тексты ответов)
src/application/    use cases — проверяют контракт команды и сами отправляют ответ
src/adapters/       клиенты внешних API: Telegram, WeatherAPI.com, Frankfurter, JokeAPI, Dog CEO, Useless Facts
```

Правила слоёв, зависимостей и именования — в [`AGENTS.md`](AGENTS.md).

- Спецификации: [`docs/specs`](docs/specs).
- Сценарии успеха и отказов: [`docs/use-cases`](docs/use-cases).
- C4 (PlantUML + SVG): [контекст](docs/c4/01-context.svg), [контейнеры](docs/c4/02-container.svg),
  компоненты по use case — [/start и ответ по умолчанию](docs/c4/03-component-commands.svg),
  [/weather](docs/c4/03-component-weather.svg), [/convert](docs/c4/03-component-convert.svg),
  [/joke](docs/c4/03-component-joke.svg), [/dog](docs/c4/03-component-dog.svg), [/fact](docs/c4/03-component-fact.svg),
  [общая ошибка и /health](docs/c4/03-component-errors.svg);
  deployment — [локально](docs/c4/04-deployment-local.svg), [production](docs/c4/04-deployment-production.svg).

## Ручная проверка

Автотестов пока нет. Таблица описывает, что бот должен ответить на каждое сообщение. Перевод строки в ответе обозначен `⏎`.

### `/start` и ответ по умолчанию

| Сообщение | Ожидаемый ответ |
|---|---|
| `/start` | `👋 Привет, <имя>! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и интересные факты.` ⏎ `Попробуй, например:` ⏎ `/convert 100 USD EUR` ⏎ `/weather Минск` ⏎ `/joke programming` ⏎ `/dog` ⏎ `/fact` |
| `привет` | `Рад буду помочь, выбери команду:` и шесть строк: `/start - приветствие`, `/convert <сумма> <из валюты> <в валюту> - конвертация, например /convert 100 USD EUR`, `/weather <город> - погода сейчас, например /weather Минск`, `/joke [категория] - шутка, например /joke programming`, `/dog - случайное фото собаки`, `/fact - случайный факт` |
| `/unknown` | То же, что на `привет` |

### `/joke`

| Сообщение | Ожидаемый ответ |
|---|---|
| `/joke` | `😄 <шутка из любой категории>` на английском |
| `/joke programming` | `😄 <шутка из категории Programming>` |
| `/Joke@<имя_бота> PROGRAMMING` (в группе) | `😄 <шутка из категории Programming>` |
| `/joke` несколько раз, пока не попадётся шутка из двух частей | `😄 <завязка>` ⏎ пустая строка ⏎ `<развязка>` |
| `/joke` несколько раз, пока не попадётся шутка из одной части | `😄 <текст шутки>` |
| `/joke foo` | `❌ Не нашёл шуток в категории «foo».` ⏎ `Формат: /joke или /joke <категория>` ⏎ `Например: /joke programming` |
| `/joke dark` (в безопасном режиме шуток нет) | `❌ Не нашёл шуток в категории «dark».` + та же подсказка формата |
| `/joke programming please` | `🤔 Не понял запрос.` ⏎ `Формат: /joke или /joke <категория>` ⏎ `Например: /joke programming` |
| `/joke`, когда в `.env.local` задан `JOKE_API_URL=https://v2.jokeapi.dev/nope` | `⚠️ Сервис шуток сейчас недоступен, попробуй позже.` |
| `/start` при том же неверном `JOKE_API_URL` | Обычное приветствие: бот продолжает работать |

### `/dog`

| Сообщение | Ожидаемый ответ |
|---|---|
| `/dog` | Фото собаки картинкой, без подписи и без ссылки |
| `/dog` два раза подряд | Два фото, обычно разные |
| `/Dog@<имя_бота>` (в группе) | Фото собаки |
| `/dog пожалуйста` | Фото собаки, лишнее слово игнорируется |
| `/dog`, когда в `.env.local` задан `DOG_API_URL=https://no-such-host.invalid` | `⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.` |
| `/joke` при том же неверном `DOG_API_URL` | Шутка: бот продолжает работать |
| `/dog`, когда Dog CEO подменён моком со ссылкой на не-картинку (см. ниже) | `⚠️ Не получилось отправить фото, попробуй ещё раз.` |

Мок для отказа Telegram: в отдельном терминале `cd docs/manual-check/broken-dog-photo && python3 -m http.server 8765 --bind 127.0.0.1`, в `.env.local` задать `DOG_API_URL=http://127.0.0.1:8765` и перезапустить `npm start`. Мок отвечает `success` со ссылкой `https://example.com/not-a-dog.jpg`, Telegram не может отправить её как фото.

### ⭐ `/fact`

| Сообщение | Ожидаемый ответ |
|---|---|
| `/fact` | `💡 <факт на английском>` |
| `/fact` два раза подряд | Два ответа, обычно разные факты |
| `/Fact@<имя_бота>` (в группе) | `💡 <факт>` |
| `/fact пожалуйста` | `💡 <факт>`, лишнее слово игнорируется |
| `/fact`, когда в `.env.local` задан `FACT_API_URL=https://uselessfacts.jsph.pl/api/v2/nope` | `⚠️ Сервис фактов сейчас недоступен, попробуй позже.` |
| `/joke` при том же неверном `FACT_API_URL` | Шутка: бот продолжает работать |

### `/weather` и `/convert` (работают как до доработок)

| Сообщение | Ожидаемый ответ |
|---|---|
| `/weather Минск` | Жирным `Минск, Беларусь`, затем эмодзи и описание погоды, температура и «ощущается как», влажность, ветер в м/с |
| `/weather` | `😕 Не указан город.` ⏎ `Формат: /weather город, например /weather Минск или /weather New York.` |
| `/weather абвгдабвгд` | `😕 Не понял, что за место «абвгдабвгд». Проверь название.` + формат |
| `/convert 10 usd eur` | Жирным `💱 10 USD = <сумма> EUR` ⏎ `Курс: 1 USD = <курс> EUR` ⏎ `Данные ЕЦБ на <дата>` |
| `/convert 10 usd` | `😕 Нужно три значения: сумма и две валюты.` ⏎ `Формат: /convert сумма из_валюты в_валюту, например /convert 100 EUR USD.` |
| `/convert abc usd eur` | `😕 Сумма должна быть положительным числом, например 100 или 12.5.` + формат |
| `/convert 10 usd xyz` | `😕 Не знаю валюту: XYZ.` ⏎ `Доступны: <список валют>` + формат |

### Бэкенд

| Запрос | Ожидаемый ответ |
|---|---|
| `GET /health` | `200`, `{"status":"ok"}` |
| `POST /telegram/webhook` без заголовка секрета | `401`, `{"error":"Invalid secret token"}` |
| `GET /anything` | `404`, `{"message":"Not Found ☕️","code":"404"}` |
| `npm start` без `TELEGRAM_TOKEN` в `.env` | Приложение не стартует: `Не заданы обязательные переменные окружения: TELEGRAM_TOKEN (config.telegramToken)…` |
