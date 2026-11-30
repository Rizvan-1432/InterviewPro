import { PrismaClient } from '@prisma/client';
import { QUESTIONS } from '../../../src/data/questions';

const prisma = new PrismaClient();

async function main() {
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