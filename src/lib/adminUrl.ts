/** URL админки (явный index.html — иначе PWA может подставить тренажёр). */
export function getAdminPanelUrl(): string {
  const fromEnv = import.meta.env.VITE_ADMIN_URL?.trim();
  if (fromEnv) {
    const base = fromEnv.replace(/\/$/, '');
    return base.endsWith('index.html') ? base : `${base}/index.html`;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/admin/index.html`;
  }
  return '/admin/index.html';
}

/** Перед переходом в админку снимаем SW тренажёра (иначе в кэше открывается приложение). */
export async function openAdminPanel(): Promise<void> {
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
  }
  window.location.assign(getAdminPanelUrl());
}