/** Базовый URL REST API (без завершающего слэша). null — запросы к аккаунту недоступны. */
export function resolveApiBase(): string | null {
  const env = import.meta.env.VITE_API_URL?.trim();
  if (import.meta.env.DEV) {
    if (!env || env === 'http://localhost:3000') return '/api';
    return env.replace(/\/$/, '');
  }
  if (!env) return null;
  return env.replace(/\/$/, '');
}