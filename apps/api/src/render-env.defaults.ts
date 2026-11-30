import { isRenderHosted, RENDER_DEFAULT_ADMIN_KEY } from './render-hosted';

/**
 * На Render при первом деплое часто не заданы ADMIN_API_KEY / CORS_ORIGINS.
 * Для публичного прода задай свои значения в Dashboard → Environment.
 */
export function applyRenderEnvDefaults(): void {
  if (!isRenderHosted()) return;

  if (!process.env.ADMIN_API_KEY?.trim()) {
    process.env.ADMIN_API_KEY = RENDER_DEFAULT_ADMIN_KEY;
    console.warn(
      `[interviewpro-api] ADMIN_API_KEY не задан → ${RENDER_DEFAULT_ADMIN_KEY} (замени в Environment).`,
    );
  }

  const cors = process.env.CORS_ORIGINS?.trim();
  const vercel = 'https://interviewpro-gamma.vercel.app';
  if (!cors) {
    process.env.CORS_ORIGINS = vercel;
    console.warn(`[interviewpro-api] CORS_ORIGINS не задан → ${vercel}`);
  } else if (!cors.includes(vercel)) {
    process.env.CORS_ORIGINS = `${cors},${vercel}`;
  }
}