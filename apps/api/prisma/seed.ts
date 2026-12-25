import { PrismaClient } from '@prisma/client';
import { QUESTIONS } from '../../../src/data/questions';
import { STARTER_CATALOG_QUESTIONS } from '../../../src/data/starterCatalog';

const prisma = new PrismaClient();

function catalogForSeed(): typeof QUESTIONS {
  if (QUESTIONS.length > 0) return QUESTIONS;
  return STARTER_CATALOG_QUESTIONS;
}

function forceSeedEnabled(): boolean {
  const v = process.env.FORCE_SEED?.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes';
}

async function main() {
  const existing = await prisma.question.count();
  const catalog = catalogForSeed();

  if (catalog.length === 0) {
    console.log(
      `Каталог пуст (0 вопросов) — seed ничего не добавляет. Сейчас в БД: ${existing}. Добавляйте вопросы через админку.`,
    );
    return;
  }

  if (existing > 0 && !forceSeedEnabled()) {
    console.log(
      `В БД уже ${existing} вопросов — seed пропущен (чтобы не возвращать удалённые и не затирать правки из админки). Для принудительного seed: FORCE_SEED=1`,
    );
    return;
  }

  const source =
    QUESTIONS.length > 0 ? 'src/data/questions.ts' : 'src/data/starterCatalog (Vibe Coder)';

  if (existing > 0 && forceSeedEnabled()) {
    console.log(`FORCE_SEED=1: обновляю ${catalog.length} вопросов из ${source} (сейчас в БД: ${existing}).`);
  } else {
    console.log(`Пустая БД — загружаю ${catalog.length} вопросов из ${source}.`);
  }

  for (const q of catalog) {
    await prisma.question.upsert({
      where: { id: q.id },
      create: {
        id: q.id,
        category: q.category,
        subcategory: q.subcategory ?? null,
        framework: q.framework ?? null,
        difficulty: q.difficulty,
        title: q.title,
        answer: q.answer,
        tags: q.tags,
      },
      update: {
        category: q.category,
        subcategory: q.subcategory ?? null,
        framework: q.framework ?? null,
        difficulty: q.difficulty,
        title: q.title,
        answer: q.answer,
        tags: q.tags,
      },
    });
  }
  const count = await prisma.question.count();
  console.log(`Seeded ${count} questions`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
