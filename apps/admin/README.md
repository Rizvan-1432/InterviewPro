# InterviewPro Admin

Локально: `npm run dev:admin` → http://localhost:5174

## Production (Vercel)

**Основной способ:** проект **`interviewpro`**, URL `https://<домен>/admin` (`npm run build:vercel`).

**Отдельный проект `admin`** (Root `apps/admin`) тоже собирается: каталог в `src/_catalog/` (копия из `src/`). После правок в `src/constants` или `src/types.ts` выполни из корня:

```bash
npm run sync:admin-catalog
```

См. [docs/VERCEL_TEAM.md](../../docs/VERCEL_TEAM.md).