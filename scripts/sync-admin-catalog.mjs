import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(root, 'apps/admin/src/_catalog');

const files = [
  'types.ts',
  'constants/categories.ts',
  'constants/categorySubcategories.ts',
  'constants/frameworkSubcategories.ts',
  'constants/frontendSubcategories.ts',
];

rmSync(dest, { recursive: true, force: true });
mkdirSync(join(dest, 'constants'), { recursive: true });

for (const rel of files) {
  const from = join(root, 'src', rel);
  const to = join(dest, rel);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
}

console.log('synced catalog → apps/admin/src/_catalog');