# InterviewPro Admin

Локально: `npm run dev:admin` → http://localhost:5174

## Production (Vercel)

**Не используйте отдельный проект Vercel с Root Directory = `apps/admin`** — админка импортирует общий код из `../../src`, без корня репозитория сборка падает (в логе ~22 файла и `added 68 packages`).

Админка публикуется **вместе с тренажёром**:

- проект **`interviewpro`**, Root Directory **`.`**
- сборка `npm run build:vercel` (см. корневой `vercel.json`)
- URL: `https://<домен>/admin`

См. [docs/VERCEL_TEAM.md](../../docs/VERCEL_TEAM.md).