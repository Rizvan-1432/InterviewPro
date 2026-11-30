/** URL админки на production (тот же Vercel + путь /admin/). */
export function getAdminPanelUrl(): string {
  const fromEnv = import.meta.env.VITE_ADMIN_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/admin`;
  }
  return '/admin';
}