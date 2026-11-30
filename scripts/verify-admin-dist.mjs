import { accessSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const index = join(root, 'dist', 'admin', 'index.html');

try {
  accessSync(index);
} catch {
  console.error('Нет dist/admin/index.html — сборка админки не попала в dist. Запусти npm run build:vercel');
  process.exit(1);
}

const sw = join(root, 'dist', 'admin', 'sw.js');
const manifest = join(root, 'dist', 'admin', 'manifest.webmanifest');
try {
  accessSync(sw);
  accessSync(manifest);
} catch {
  console.error('Нет dist/admin/sw.js или manifest — PWA админки не собрался');
  process.exit(1);
}
console.log('dist/admin ok (index, sw, manifest)');