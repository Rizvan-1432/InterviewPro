# InterviewPro Admin

Локально: `npm run dev:admin` → http://localhost:5174

## Production (Vercel)

**Основной способ:** проект **`interviewpro`**, URL `https://<домен>/admin` (`npm run build:vercel`).

**Отдельный проект `admin`** (Root `apps/admin`) тоже собирается: каталог в `src/_catalog/` (копия из `src/`). После правок в `src/constants` или `src/types.ts` выполни из корня:

```bash
npm run sync:admin-catalog
npm run export:starter-json   # JSON для импорта в админке и docs/catalog
```

## Импорт и экспорт

- **Скачать JSON / CSV** — весь каталог из БД.
- **Импорт JSON или CSV** — превью (создать / обновить / пропуск), строгая проверка существующих категорий, предупреждения о дубликатах **title**, затем «Опубликовать в каталог».
- **Senior и практические кейсы** — готовый пакет вопросов уровня Senior. Категории только из списка приложения.

## Первое наполнение БД

1. Пустая БД: `npm run db:setup` — seed подставит **12 вопросов Vibe Coder** из `src/data/starterCatalog/`, если `src/data/questions.ts` пуст.
2. Уже есть данные в Postgres: в админке блок **«Импорт каталога»** → кнопка **Vibe Coder — стартовый набор** или файл `docs/catalog/vibe-coder-starter.json`.

См. [docs/VERCEL_TEAM.md](../../docs/VERCEL_TEAM.md).