import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const { pathname } = window.location;

function isAdminStaticPath(): boolean {
  return (
    pathname.startsWith('/admin/assets/') ||
    pathname === '/admin/index.html' ||
    pathname.endsWith('/admin/sw.js') ||
    pathname.endsWith('/admin/manifest.webmanifest') ||
    pathname.endsWith('/admin/registerSW.js')
  );
}

/** SW тренажёра иногда отдаёт главный index.html на /admin/index.html → React не монтируется, пустой экран (часто на телефоне). */
function isTrainerBundleServedOnAdminPath(): boolean {
  for (const el of document.querySelectorAll('script[type="module"][src]')) {
    const src = el.getAttribute('src') ?? '';
    if (src.startsWith('/assets/') && !src.startsWith('/admin/')) return true;
  }
  return false;
}

if (pathname.startsWith('/admin')) {
  if (!isAdminStaticPath()) {
    const target = `/admin/index.html${window.location.search}${window.location.hash}`;
    window.location.replace(target);
  } else if (isTrainerBundleServedOnAdminPath()) {
    const q = window.location.search ? `${window.location.search}&` : '?';
    window.location.replace(`/admin/index.html${q}_swfix=${Date.now()}`);
  }
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}