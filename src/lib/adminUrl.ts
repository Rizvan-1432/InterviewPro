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

/** Переход на /admin/index.html (отдельный PWA, не кэш тренажёра). */
export function openAdminPanel(): void {
  window.location.assign(getAdminPanelUrl());
}