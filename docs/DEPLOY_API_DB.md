# Сервер (API) и база данных в облаке

На **Vercel** живут только сайт (тренажёр + `/admin`). **NestJS** и **PostgreSQL** поднимаются на **Render** по файлу **`render.yaml`** в корне репозитория.

## Что получится

| Компонент | Где | Зачем |
|-----------|-----|--------|
| PostgreSQL | Render (`interviewpro-db`) | Вопросы из админки |
| API NestJS | Render (`interviewpro-api`) | REST + `x-admin-key` |
| Фронт | Vercel (`interviewpro`) | Уже задеплоен |

Альтернатива БД: [Neon](https://neon.tech) — тогда в Render только Web Service, `DATABASE_URL` вручную из Neon.

---

## Шаг 1 — Blueprint на Render

1. [render.com](https://render.com) → войти через GitHub.
2. **New** → **Blueprint**.
3. Репозиторий **Rizvan-1432/InterviewPro**, ветка **main** — Render подхватит `render.yaml` из корня.
   Прямо: [New Blueprint](https://dashboard.render.com/blueprints/new) → **Connect repository** → InterviewPro.
4. **Apply** — создадутся **interviewpro-db** и **interviewpro-api** (первая сборка 5–15 мин).

Сборка: `npm run build:api:render` (только compile Nest). Миграции и seed — при **старте** (`npm run start:render`), когда API уже видит PostgreSQL.

---

## Шаг 2 — Переменные API на Render

Открой **interviewpro-api** → **Environment**.

| Переменная | Значение |
|------------|----------|
| `DATABASE_URL` | Уже от базы (не трогать) |
| `ADMIN_API_KEY` | Свой секрет, напр. `openssl rand -hex 32` — **тот же** вводите в админке |
| `CORS_ORIGINS` | `https://interviewpro-gamma.vercel.app` (через запятую, если несколько доменов) |
| `JWT_SECRET` | Свой секрет для входа учеников (`openssl rand -hex 32`). В Blueprint может сгенерироваться автоматически |
| `OPENAI_API_KEY` | Необязательно. Если задан, `/evaluate-answer` проверяет «Свой ответ» через OpenAI-совместимый API |
| `OPENAI_BASE_URL` | Необязательно. По умолчанию `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Необязательно. По умолчанию `gpt-4o-mini` |
| `PUBLIC_API_URL` | Публичный URL API для OAuth callback, например `https://interviewpro-api-mn9h.onrender.com` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Необязательно. Без них кнопка Google скрыта |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Необязательно. Без них кнопка GitHub скрыта |

Для проверки можно временно:  
`ADMIN_API_KEY=change-me-local-admin-key` — **только не для публичного продакшена**.

**Save** → **Manual Deploy** (если нужно перезапустить).

**Если в логах `dpg-…-a:5432` и P1001:** в **interviewpro-db** → **Info** скопируй **External Database URL** (должен быть хост вида `dpg-….frankfurt-postgres.render.com` и `?sslmode=require`). Вставь в **interviewpro-api** → **DATABASE_URL** (замени старое значение) → **Save** → **Deploy**. Скрипт `start:render` тоже пробует external-варианты автоматически.

Проверка в браузере:

- `https://ТВОЙ-СЕРВИС.onrender.com/health` → `{"status":"ok","adminKeyConfigured":true,...}` — если `false`, задай `ADMIN_API_KEY` и **Redeploy**
- `curl -H "x-admin-key: ВАШ_КЛЮЧ" https://…/admin/ping` → `ok`

На бесплатном тарифе сервис «засыпает» — первый запрос после простоя 30–60 с.

---

## Шаг 3 — Связать Vercel с API

Проект **interviewpro** на Vercel → **Settings** → **Environment Variables**:

| Имя | Значение |
|-----|----------|
| `VITE_API_URL` | `https://interviewpro-api.onrender.com` (ваш URL Render **без** `/` в конце) |

Окружения: **Production** (и Preview по желанию). **Redeploy** production.

После redeploy:

- Тренажёр: **Профиль → Обновить каталог с сервера**
- Админка `…/admin/index.html`: **URL API** = тот же `https://…onrender.com`, **ключ** = ваш `ADMIN_API_KEY` → **Сохранить и загрузить вопросы**

---

## Шаг 4 — Локально (как раньше)

Docker Postgres на **5433**:

```bash
cp apps/api/.env.example apps/api/.env
npm run db:up
npm run db:setup
npm run dev:stack
```

Облако локально не нужно.

---

## Команды из корня репозитория

```bash
npm run build:api:render   # как на Render: только build
npm run start:render       # migrate + seed(если БД пустая) + API (на Render — start command)
```

**Seed на Render:** если в PostgreSQL уже есть вопросы, seed **не запускается** — иначе после каждого push возвращались удалённые и затирались правки из админки. Принудительно: Environment `FORCE_SEED=1` → Redeploy → убрать переменную.

---

## Ошибки

| Симптом | Решение |
|---------|---------|
| Render: `npm error` / `package-lock.json` out of sync | Закоммить обновлённый `package-lock.json`. |
| Render: `P1001: Can't reach database` **на build** | Миграции только в `npm run start:render`, не в build. |
| Render: `P1001` **при старте API** | 1) **Start Command:** `npm run start:render` (не `start:prod`). 2) API и БД в **одном регионе** (оба Frankfurt) — иначе Internal URL не работает. 3) **interviewpro-api** → Environment → `DATABASE_URL` = **Internal Database URL** из **interviewpro-db**. Если БД создалась в Oregon — удали БД и пересоздай Blueprint или поставь **External** URL с `?sslmode=require`. |
| Админка: API ошибка на Vercel | Нет `VITE_API_URL` или redeploy после добавления |
| Ключ не принимается | `ADMIN_API_KEY` на Render ≠ значение в форме админки |
| CORS / Failed to fetch | Добавить точный origin в `CORS_ORIGINS` |
| После каждого push снова старые вопросы | Было: seed на каждый старт. Исправлено: seed только для пустой БД. Уже залитые вопросы удалите в админке ещё раз после деплоя фикса. |
| Пустой каталог | Первый старт: seed должен залить файл. Логи: `Пустая БД — загружаю…`. Вручную: `DATABASE_URL=… npm run seed -w @interviewpro/api` |

См. также [DEPLOY.md](./DEPLOY.md), [VERCEL_TEAM.md](./VERCEL_TEAM.md).