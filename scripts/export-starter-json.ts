import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STARTER_CATALOG_QUESTIONS } from '../src/data/starterCatalog/index';
import { SENIOR_CATALOG_QUESTIONS } from '../src/data/seniorCatalog/index';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function writePayload(
  rels: string[],
  payload: { app: string; version: number; label: string; questions: unknown },
) {
  const json = `${JSON.stringify(payload, null, 2)}\n`;
  for (const rel of rels) {
    const out = join(root, rel);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, json);
  }
}

writePayload(['apps/admin/public/vibe-coder-starter.json', 'docs/catalog/vibe-coder-starter.json'], {
  app: 'interviewpro',
  version: 1,
  label: 'Vibe Coder — стартовый набор',
  questions: STARTER_CATALOG_QUESTIONS,
});

writePayload(['apps/admin/public/senior-practical-pack.json', 'docs/catalog/senior-practical-pack.json'], {
  app: 'interviewpro',
  version: 1,
  label: 'Senior и практические кейсы',
  questions: SENIOR_CATALOG_QUESTIONS,
});

console.log(
  `exported ${STARTER_CATALOG_QUESTIONS.length} starter + ${SENIOR_CATALOG_QUESTIONS.length} senior questions → admin public + docs/catalog`,
);
