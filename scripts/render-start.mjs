#!/usr/bin/env node
/**
 * Старт API на Render: ждём БД → migrate → seed (только если БД пустая) → Nest.
 * Повторный seed с затиранием каталога: Environment FORCE_SEED=1.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { candidateDatabaseUrls, maskDatabaseUrl } from './render-database-url.mjs';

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

async function tryConnectWithUrl(url, attempts = 6) {
  const { PrismaClient } = await import('@prisma/client');
  for (let i = 1; i <= attempts; i += 1) {
    const prisma = new PrismaClient();
    try {
      await prisma.$connect();
      await prisma.$disconnect();
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (i === attempts) console.warn(`  нет связи: ${msg.slice(0, 100)}`);
      await prisma.$disconnect().catch(() => {});
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  return false;
}

async function waitForDatabase() {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    console.error(
      'DATABASE_URL не задан. Render → interviewpro-api → Environment → Add from database → interviewpro-db (или вставь External Database URL из interviewpro-db → Info).',
    );
    process.exit(1);
  }

  const candidates = candidateDatabaseUrls(raw);
  console.log(`Вариантов подключения к Postgres: ${candidates.length}`);

  for (const candidate of candidates) {
    process.env.DATABASE_URL = candidate;
    console.log(`Пробуем: ${maskDatabaseUrl(candidate)}`);
    if (await tryConnectWithUrl(candidate)) {
      console.log('PostgreSQL доступен.');
      return;
    }
  }

  console.error(
    [
      'Не удалось подключиться к PostgreSQL.',
      'Render → interviewpro-db → Info → скопируй External Database URL (с ?sslmode=require)',
      '→ interviewpro-api → Environment → DATABASE_URL → Save → Redeploy.',
      'Убедись, что БД status Available (free tier не suspended).',
    ].join('\n'),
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