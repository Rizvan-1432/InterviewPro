import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: null,
      includeAssets: ['favicon.png', 'pwa-*.png'],
      manifest: {
        /** Стабильный id — не менять без нужды, иначе Android снова спросит про иконку. */
        id: 'interviewpro-trainer',
        name: 'InterviewPro — подготовка к IT-собеседованиям',
        short_name: 'InterviewPro',
        description: 'Тренажёр вопросов и ответов для IT-собеседований',
        lang: 'ru',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        display_override: ['standalone', 'browser'],
        prefer_related_applications: false,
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
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        /** С prompt-режимом не активируем SW сами — иначе Chrome каждый раз пересобирает WebAPK и показывает «Проверьте новый значок». */
        skipWaiting: false,
        clientsClaim: false,
        cleanupOutdatedCaches: true,
        /** Без navigateFallback: иначе SW подменяет /admin на тренажёр */
        navigateFallback: undefined,
        navigateFallbackDenylist: [/^\/admin(\/|$)/],
        globIgnores: ['admin/**', '**/admin/**'],
      },
      // В dev SW/workbox часто падает без готового dist — PWA только для production build.
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    port: 5173,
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