import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const { pathname } = window.location;
if (
  pathname.startsWith('/admin') &&
  !pathname.startsWith('/admin/assets/') &&
  pathname !== '/admin/index.html'
) {
  const target = `/admin/index.html${window.location.search}${window.location.hash}`;
  window.location.replace(target);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);