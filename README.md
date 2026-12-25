# InterviewPro — веб-тренажёр

**Автор:** Бакаев Ризван  
**Репозиторий:** https://github.com/Rizvan-1432/InterviewPro

Приложение для подготовки к IT-собеседованиям: каталог вопросов, фильтры, карточки, прогресс.  
Стек: **Vite + React** (ученик), **NestJS + Prisma + PostgreSQL** (API), отдельная **админка** для CRUD.

**Production:** фронт на Vercel, **API и PostgreSQL** — [Render Blueprint](docs/DEPLOY_API_DB.md) (`render.yaml`).

## Что нужно

- **Node.js** 20+ (рекомендуется LTS)
- **Docker Desktop** — для локальной PostgreSQL (порт **5433**, чтобы не мешать другому Postgres на 5432)

## Первый запуск (полный стек)

Из корня репозитория:

```bash
npm install
```

Если `npm run dev:admin` падает с `@rollup/rollup-darwin-arm64`: из корня выполни `rm -rf node_modules && npm install` (на Mac ARM).

Скопируй конфиг API (один раз):

```bash
cp apps/api/.env.example apps/api/.env
```

Подними базу и залей схему + seed:

```bash
npm run db:up
npm run db:setup
```

Запусти **API, админку и основное приложение** одной командой:

```bash
npm run dev:stack
```

| Сервис | URL | Назначение |
|--------|-----|------------|
| Учебное приложение | http://localhost:5173 | Тренажёр для ученика |
| Админка | http://localhost:5174 | Редактирование каталога в БД |
| API | http://localhost:3000 | REST (см. ниже про прокси) |

В dev основное приложение и админка ходят в API через прокси **`/api`** → `localhost:3000` — отдельный `VITE_API_URL` не обязателен.

### Админка

**Локально:** http://localhost:5174  

**На Vercel:** `https://<ваш-домен>/admin` или **Профиль → «Открыть админку каталога»** (вместе с тренажёром, один деплой).

#### Подключение

1. Открой http://localhost:5174 (или `/admin` на production)  
2. **URL API:** оставь `/api`  
3. **Ключ админа:** `change-me-local-admin-key` (как в `apps/api/.env`, переменная `ADMIN_API_KEY`)  
4. **«Сохранить и загрузить вопросы»** — должен быть статус API и ключа «ok»

### Учебное приложение и каталог с сервера

После изменений в админке открой приложение и при необходимости: **Профиль → «Обновить каталог с сервера»**.  
Без API каталог пуст — вопросы нужно загружать из API (админка / БД).

### Аккаунт и облачный прогресс

**Профиль → Облачный аккаунт**: регистрация по email и паролю (от 8 символов). Прогресс, имя, «Продолжить», статистика и дневная цель синхронизируются с API (`JWT_SECRET` в `apps/api/.env` локально, на Render — см. [DEPLOY_API_DB.md](docs/DEPLOY_API_DB.md)). Без входа всё по-прежнему хранится в браузере и в JSON-резервной копии.

## Тесты

```bash
npm run test          # unit: spacedRepetition, studyDeck
npm run test:e2e:install   # один раз: браузер Chromium
npm run test:e2e      # e2e: категории → практика → оценка (поднимает dev-сервер)
```

## Запуск по частям

Только тренажёр (без БД; без API список вопросов будет пустым):

```bash
npm run dev
```

Только API (нужны Docker + `apps/api/.env`):

```bash
npm run db:up    # если Postgres ещё не запущен
npm run dev:api
```

Только админка (API должен работать):

```bash
npm run dev:admin
```

## Полезные команды

```bash
npm run build          # production: тренажёр + /admin (как на Vercel)
npm run build:app      # только тренажёр, без админки
npm run build:admin    # сборка админки
npm run build:api      # сборка API
npm run check          # typecheck + lint
npm run db:up          # Postgres в Docker
npm run db:setup       # prisma migrate/deploy + seed
```

## Каталог вопросов

Статические файлы в `src/data/questions.ts` пустые намеренно. Источник вопросов — **API + админка** (PostgreSQL).

Senior-пакет и практические кейсы лежат в `docs/catalog/senior-practical-pack.json` и публикуются **только через админку**: `/admin` → «Senior и практические кейсы» → превью → «Опубликовать в каталог». После деплоя API пользователь нажимает эту кнопку со своим admin key.

## Деплой

Инструкция для бесплатных tier (Neon, Render, Vercel): **`docs/DEPLOY.md`**.