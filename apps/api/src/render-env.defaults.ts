/**
 * На Render при первом деплое часто не заданы ADMIN_API_KEY / CORS_ORIGINS (Blueprint sync: false).
 * Временные значения по docs; для публичного прода лучше задать свои в Dashboard → Environment.
 */
export function applyRenderEnvDefaults(): void {
  if (process.env.RENDER !== 'true') return;

  if (!process.env.ADMIN_API_KEY?.trim()) {
    process.env.ADMIN_API_KEY = 'change-me-local-admin-key';
    console.warn(
      '[interviewpro-api] ADMIN_API_KEY не задан на Render → используется change-me-local-admin-key (замени в Environment).',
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