import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STARTER_CATALOG_QUESTIONS } from '../src/data/starterCatalog/index';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const payload = {
  app: 'interviewpro',
  version: 1,
  label: 'Vibe Coder — стартовый набор',
  questions: STARTER_CATALOG_QUESTIONS,
};

const json = `${JSON.stringify(payload, null, 2)}\n`;

for (const rel of ['apps/admin/public/vibe-coder-starter.json', 'docs/catalog/vibe-coder-starter.json']) {
  const out = join(root, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, json);
}

console.log(`exported ${STARTER_CATALOG_QUESTIONS.length} questions → admin public + docs/catalog`);