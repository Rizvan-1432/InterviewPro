import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_ADMIN_BASE ?? '/';
const isProdAdmin = base.startsWith('/admin');

export default defineConfig({
  base,
  plugins: [
    react(),
    ...(isProdAdmin
      ? [
          VitePWA({
            registerType: 'autoUpdate',
            manifest: {
              id: '/admin/',
              scope: '/admin/',
              start_url: '/admin/index.html',
              name: 'InterviewPro Admin',
              short_name: 'IP Admin',
              description: 'Редактирование каталога вопросов InterviewPro',
              lang: 'ru',
              display: 'standalone',
              orientation: 'portrait',
              theme_color: '#111412',
              background_color: '#111412',
              icons: [
                {
                  src: '/pwa-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                  purpose: 'any',
                },
                {
                  src: '/pwa-maskable-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                  purpose: 'maskable',
                },
                {
                  src: '/pwa-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'any',
                },
                {
                  src: '/pwa-maskable-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'maskable',
                },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,ico,png}'],
              navigateFallback: '/admin/index.html',
              navigateFallbackDenylist: [/^\/admin\/assets\//],
            },
            devOptions: { enabled: false },
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@ip': path.resolve(__dirname, 'src/_catalog'),
    },
  },
  server: {
    port: 5174,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
});