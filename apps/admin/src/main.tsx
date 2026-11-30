import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { fixStaleProductionStorage } from './api';
import { unregisterForeignServiceWorkers } from './unregisterForeignSw';
import './admin.css';

void unregisterForeignServiceWorkers().then(() => {
  fixStaleProductionStorage();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);