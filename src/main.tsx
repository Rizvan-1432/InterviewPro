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

if (pathname.startsWith('/admin') && !isAdminStaticPath()) {
  const target = `/admin/index.html${window.location.search}${window.location.hash}`;
  window.location.replace(target);
} else if (!pathname.startsWith('/admin')) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}