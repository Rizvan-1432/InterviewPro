import { accessSync } from 'node:fs';
import { join } from 'node:path';

const index = join(import.meta.dirname, '..', 'dist', 'admin', 'index.html');

try {
  accessSync(index);
} catch {
  console.error('Нет dist/admin/index.html — сборка админки не попала в dist. Запусти npm run build:vercel');
  process.exit(1);
}

console.log('dist/admin/index.html ok');