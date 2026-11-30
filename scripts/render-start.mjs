#!/usr/bin/env node
/**
 * Старт API на Render: ждём БД → migrate → seed → Nest.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: root,
      stdio: 'inherit',
      shell: false,
      ...opts,
    });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
  });
}

async function waitForDatabase() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.error('DATABASE_URL не задан. В Render: Services → interviewpro-api → Environment → привяжи Postgres (Internal URL).');
    process.exit(1);
  }

  const { PrismaClient } = await import('@prisma/client');
  const max = 45;
  for (let i = 1; i <= max; i += 1) {
    const prisma = new PrismaClient();
    try {
      await prisma.$connect();
      await prisma.$disconnect();
      console.log(`PostgreSQL доступен (попытка ${i}).`);
      return;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn(`Ожидание БД ${i}/${max}: ${msg.slice(0, 120)}`);
      await prisma.$disconnect().catch(() => {});
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  console.error(
    'Не удалось подключиться к PostgreSQL. Проверь: 1) API и БД в одном регионе (Frankfurt); 2) DATABASE_URL = Internal URL из interviewpro-db; 3) БД не suspended.',
  );
  process.exit(1);
}

async function main() {
  await waitForDatabase();
  await run('npm', ['run', 'prisma:deploy', '-w', '@interviewpro/api']);
  await run('npm', ['run', 'seed', '-w', '@interviewpro/api']);
  await run('npm', ['run', 'start:prod', '-w', '@interviewpro/api']);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});