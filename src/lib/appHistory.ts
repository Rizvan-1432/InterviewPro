import type { AppTab } from '../components/BottomNav';

export const TAB_PATHS: Record<AppTab, string> = {
  home: '/',
  categories: '/categories',
  study: '/practice',
  learned: '/learned',
  profile: '/profile',
};

const PATH_TABS: Record<string, AppTab> = {
  '/': 'home',
  '/categories': 'categories',
  '/practice': 'study',
  '/study': 'study',
  '/learned': 'learned',
  '/profile': 'profile',
};

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function tabFromPath(pathname: string): AppTab {
  const path = normalizePathname(pathname);
  return PATH_TABS[path] ?? 'home';
}

export function pathForTab(tab: AppTab): string {
  return TAB_PATHS[tab];
}

export function isKnownAppPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return path in PATH_TABS;
}
