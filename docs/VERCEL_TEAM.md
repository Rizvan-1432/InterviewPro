# Vercel: команда lessonshtml5-4866s-projects

Команда: [lessonshtml5-4866s-projects](https://vercel.com/lessonshtml5-4866s-projects)

Репозиторий: `https://github.com/Rizvan-1432/InterviewPro`

### Задеплоено

| Проект | Dashboard | Примечание |
|--------|-----------|------------|
| **interviewpro** | [interviewpro](https://vercel.com/lessonshtml5-4866s-projects/interviewpro) | Тренажёр + **админка** на том же домене |

**Прод:** https://interviewpro-lessonshtml5-4866s-projects.vercel.app  

**Админка:** `https://…vercel.app/admin` (или **Профиль → «Открыть админку каталога»**).  

Отдельный проект `admin` на Vercel **не обязателен** — в production админка собирается в `dist/admin` (`npm run build:vercel`).

В админке укажите **URL API** (Render/Railway) и **ADMIN_API_KEY** (как в `apps/api/.env`).

### Установка на телефон (PWA)

Сайт отдаёт **manifest** и **service worker** (сборка с `vite-plugin-pwa`). Если браузер пишет, что **приложение нельзя установить**:

1. **Deployment Protection** — при включённом Vercel SSO страница не считается публичным PWA. В [настройках проекта](https://vercel.com/lessonshtml5-4866s-projects/interviewpro/settings/deployment-protection) отключите защиту или разрешите публичный доступ к Production.
2. Открывайте **Production URL**, не preview-ссылку с хешем.
3. **Android (Chrome):** меню → «Установить приложение» / «Добавить на главный экран» (после пункт 1).
4. **iPhone (Safari):** «Поделиться» → **«На экран Домой»** — установка без отдельного магазина; если защита Vercel включена, сначала войдите в SSO в Safari.

### Значок Google / Chrome на ярлыке (Android)

Это **не ваша иконка** — система показывает **бейдж Chrome**, что на экран добавлен **ярлык сайта**, а не установленное PWA-приложение.

**Почему так бывает**

- Выбрано **«Добавить на главный экран»** / «Создать ярлык», а не **«Установить приложение»**.
- Сайт не прошёл проверку PWA (manifest, service worker, HTTPS) — часто из‑за **Deployment Protection** на Vercel.
- Старный ярлык остался от прошлой установки.

**Что сделать**

1. Удалите старый ярлык с рабочего стола.
2. Откройте production-URL в **Chrome** (после отключения Vercel SSO).
3. Меню (⋮) → **«Установить приложение»** / Install app — дождитесь предложения установки.
4. Подтвердите установку. У **настоящего** PWA бейджа Chrome на иконке **нет** (запуск без адресной строки, `display: standalone`).

В manifest используются отдельные **maskable**-иконки (`pwa-maskable-*.png`) — пересобрать: `npm run icons`.

## Вариант A — через Git (рекомендуется)

Один раз в браузере (под аккаунтом с доступом к команде):

1. Открой **Add New… → Project** в [дашборде команды](https://vercel.com/lessonshtml5-4866s-projects).
2. **Import** репозитория `Rizvan-1432/InterviewPro`.
3. **Учебное приложение** (первый проект):
   - **Root Directory:** `.` (корень репозитория)
   - Framework: **Vite** (подтянется из `vercel.json`)
   - **Build Command:** `npm run build` (уже в `vercel.json`)
   - **Output Directory:** `dist`
   - Имя проекта, например: `interviewpro` или `it-interview`
4. **Deploy**. После деплоя при необходимости добавь **Environment Variables**:
   - `VITE_API_URL` — URL продакшен-API (Render/Railway), если каталог с сервера нужен. Без переменной работает встроенный каталог из `src/data/questions.ts`.
5. **Админка** (второй проект в той же команде):
   - Снова **Import** тот же репозиторий.
   - **Root Directory:** `apps/admin`
   - Остальное из `apps/admin/vercel.json`
   - Имя, например: `interviewpro-admin`

Автодеплой: каждый push в ветку, выбранную в Vercel (обычно `main`), пересобирает проект.

## Вариант B — Vercel CLI

Требуется вход: `npm run vercel:login` или токен [vercel.com/account/tokens](https://vercel.com/account/tokens) в `VERCEL_TOKEN`.

Из корня репозитория:

```bash
# учебное приложение
npm run vercel:link:app    # один раз: выбери команду lessonshtml5-4866s-projects
npm run vercel:deploy:app

# админка (деплой из корня репозитория — нужен общий src/)
vercel link --project admin --scope lessonshtml5-4866s-projects
npm run vercel:deploy:admin
```

С токеном без интерактива:

```bash
export VERCEL_TOKEN="..."
npm run vercel:deploy:app
npm run vercel:deploy:admin
```

## CORS и админка

Если API уже на Render/Railway, обнови `CORS_ORIGINS` на API двумя URL вида:

`https://<app>.vercel.app,https://<admin>.vercel.app`

Подробнее: [DEPLOY.md](./DEPLOY.md).