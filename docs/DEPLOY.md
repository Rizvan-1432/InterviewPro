# Деплой: приложение + админка + API (0 ₽ на старте)

**Пошагово API + БД на Render:** [DEPLOY_API_DB.md](./DEPLOY_API_DB.md) (файл `render.yaml` в корне).

## Схема

1. **PostgreSQL** — Render (`render.yaml`, база `interviewpro-db`) или [Neon](https://neon.tech).
2. **API (NestJS)** — Render Web Service `interviewpro-api` (Blueprint) или [Railway](https://railway.app).
3. **Vercel (корень репозитория)** — тренажёр + админка на `/admin/` (`build:vercel`). См. **`docs/VERCEL_TEAM.md`**.
4. **Админка в production:** `https://<ваш-домен>/admin` — URL API и ключ в форме (нужен задеплоенный **API**).

На обоих фронтах в Vercel задай переменную:

`VITE_API_URL=https://твой-api.onrender.com`

На API (Render):

| Переменная | Значение |
|------------|----------|
| `DATABASE_URL` | из Neon |
| `ADMIN_API_KEY` | длинный секрет (тот же вводишь в админке) |
| `CORS_ORIGINS` | `https://твое-приложение.vercel.app,https://твоя-админка.vercel.app` |
| `PORT` | `3000` (Render часто подставляет сам) |

Build API: `npm install && npm run prisma:deploy -w @interviewpro/api && npm run build -w @interviewpro/api`  
Start: `npm run start:prod -w @interviewpro/api`

Первый раз залей вопросы: локально `npm run db:setup` или на CI один раз `npm run seed -w @interviewpro/api`.

## Локально

PostgreSQL для проекта — **порт 5433** (на Mac часто уже занят 5432 другим Postgres → ошибка Prisma `P1010`).

```bash
cp apps/api/.env.example apps/api/.env
npm install
# Включи Docker Desktop, затем:
npm run db:up
npm run db:setup
npm run dev:api    # :3000
npm run dev        # :5173
npm run dev:admin  # :5174
```

В корне `.env` с `VITE_API_URL=http://localhost:3000` — приложение читает вопросы из API.

Без `VITE_API_URL` работает **встроенный** каталог из `src/data/questions.ts` (офлайн-фолбэк).

## Админка

1. Открой `http://localhost:5174` (или URL Vercel админки).
2. URL API + `ADMIN_API_KEY`.
3. «+ Вопрос» — сразу видно в приложении после обновления страницы.