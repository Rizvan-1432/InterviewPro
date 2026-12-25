import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@ip': path.resolve(__dirname, 'apps/admin/src/_catalog'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'apps/admin/src/**/*.test.ts'],
  },
});
