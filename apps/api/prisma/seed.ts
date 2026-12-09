import { PrismaClient } from '@prisma/client';
import { QUESTIONS } from '../../../src/data/questions';

const prisma = new PrismaClient();

function forceSeedEnabled(): boolean {
  const v = process.env.FORCE_SEED?.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes';
}

async function main() {
  const existing = await prisma.question.count();

  if (QUESTIONS.length === 0) {
    console.log(
      `Статический каталог пуст (0 вопросов) — seed ничего не добавляет. Сейчас в БД: ${existing}. Добавляйте вопросы через админку.`,
    );
    return;
  }

  if (existing > 0 && !forceSeedEnabled()) {
    console.log(
      `В БД уже ${existing} вопросов — seed пропущен (чтобы не возвращать удалённые и не затирать правки из админки). Для принудительного seed: FORCE_SEED=1`,
    );
    return;
  }

  if (existing > 0 && forceSeedEnabled()) {
    console.log(`FORCE_SEED=1: обновляю ${QUESTIONS.length} вопросов из файла (сейчас в БД: ${existing}).`);
  } else {
    console.log(`Пустая БД — загружаю стартовый каталог (${QUESTIONS.length} вопросов).`);
  }

  for (const q of QUESTIONS) {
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
