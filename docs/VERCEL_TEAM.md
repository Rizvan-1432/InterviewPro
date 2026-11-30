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

### По `/admin` открывается тренажёр, а не админка

1. **Service worker (PWA)** — раньше подменял `/admin` на главный `index.html`. В `vite.config.ts` добавлен `navigateFallbackDenylist: [/^\\/admin/]`. После деплоя: жёсткое обновление (закрой PWA и зайди снова) или Chrome → Очистить данные сайта.
2. **Сборка** — нужен `npm run build:vercel` (в `vercel.json`), чтобы в `dist/admin` лежала админка.
3. URL: **`https://interviewpro-gamma.vercel.app/admin/index.html`** (без `?` в конце).
4. **Не** смотрите проект Vercel **`admin`** на скриншоте (отдельный деплой, Build Failed) — нужен только **interviewpro** → Visit + `/admin/index.html`.
5. Если всё ещё тренажёр: Chrome → настройки сайта → **очистить данные** (старый service worker).

### «Это приложение нельзя установить» на странице админки

**Нормально.** Админка **не** ставится на экран как PWA (нет отдельного manifest). Устанавливай только **тренажёр** с главной (`/`). Админку открывай в браузере: `/admin/index.html` или **Профиль → Открыть админку** в установленном тренажёре.

### Ошибка: «22 deployment files», `added 68 packages`, сборка admin падает

Это проект Vercel **`admin`** (Root Directory = `apps/admin`). Туда **не** нужно пушить админку.

**Сделайте так:**

1. [Проект interviewpro](https://vercel.com/lessonshtml5-4866s-projects/interviewpro/settings/git) — **Root Directory: `.`**, Build: `npm run build:vercel`, Output: `dist`.
2. Проект **`admin`** — **отключите** Production Deployments (Settings → Git → отключить) или **удалите** проект.
3. Запустите **Redeploy** у **interviewpro** на ветке `main`.

Успешная сборка interviewpro: `added` **сотни** пакетов (workspaces), в конце строка `admin → dist/admin`.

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
3. **Один проект** `interviewpro`:
   - **Root Directory:** `.` (корень репозитория)
   - **Build Command:** `npm run build:vercel` (из `vercel.json`)
   - **Output Directory:** `dist`
4. **Deploy**. Переменные при необходимости:
   - `VITE_API_URL` — URL API (Render/Railway) для каталога в тренажёре.
5. Админка на том же URL: **`/admin`** (отдельный проект Vercel не нужен).

Автодеплой: push в `main` → пересборка `interviewpro`.

## Вариант B — Vercel CLI

Требуется вход: `npm run vercel:login` или токен [vercel.com/account/tokens](https://vercel.com/account/tokens) в `VERCEL_TOKEN`.

Из корня репозитория:

```bash
npm run vercel:link:app
npm run vercel:deploy:app
```

## CORS и API

На API (Render) в `CORS_ORIGINS` достаточно одного origin приложения:

`https://interviewpro-lessonshtml5-4866s-projects.vercel.app`

(админка на том же домене, путь `/admin`)

Подробнее: [DEPLOY.md](./DEPLOY.md).