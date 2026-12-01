import { useEffect, useState } from 'react';
import {
  fetchHealth,
  getAdminKey,
  getDefaultAdminKey,
  getDefaultApiUrl,
  pingAdmin,
  setAdminKey,
  setApiBase,
} from '../api';

function isLocalDevMachine(): boolean {
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

type ConnectionPanelProps = {
  apiUrl: string;
  onApiUrlChange: (v: string) => void;
  adminKey: string;
  onAdminKeyChange: (v: string) => void;
  onApplied: () => void;
  apiOnline: boolean | null;
  keyOk: boolean | null;
  onCheck: () => void;
};

export function ConnectionPanel({
  apiUrl,
  onApiUrlChange,
  adminKey,
  onAdminKeyChange,
  onApplied,
  apiOnline,
  keyOk,
  onCheck,
}: ConnectionPanelProps) {
  const [checking, setChecking] = useState(false);
  const connected = apiOnline === true && keyOk === true;
  const [expanded, setExpanded] = useState(() => !connected);

  useEffect(() => {
    if (connected) setExpanded(false);
  }, [connected]);

  const persistConnectionFields = () => {
    const url =
      apiUrl.trim() ||
      getDefaultApiUrl() ||
      (import.meta.env.DEV ? '/api' : isLocalDevMachine() ? 'http://localhost:3000' : '');
    if (url) setApiBase(url);
    const key = adminKey.trim() || getDefaultAdminKey();
    if (key) setAdminKey(key);
  };

  const apply = () => {
    persistConnectionFields();
    onApplied();
    void runCheck();
  };

  const runCheck = async () => {
    setChecking(true);
    try {
      persistConnectionFields();
      await onCheck();
    } finally {
      setChecking(false);
    }
  };

  return (
    <section
      className={`panel panel--connection${expanded ? ' panel--connection-open' : ' panel--connection-collapsed'}`}
      aria-label="Подключение к API"
    >
      <div className="status-bar status-bar--connection">
        <button
          type="button"
          className="status-bar__toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          <h2 className="status-bar__title">Подключение</h2>
          <span className="status-bar__chev" aria-hidden="true">
            {expanded ? '▾' : '▸'}
          </span>
        </button>
        <div className="status-bar__chips">
          <StatusChip label="API" ok={apiOnline} pending={checking && apiOnline === null} />
          <StatusChip label="Ключ" ok={keyOk} pending={checking && keyOk === null} />
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => void runCheck()}>
          ↻
        </button>
      </div>
      {expanded ? null : connected ? (
        <p className="admin__hint admin__hint--compact">API и ключ в порядке. Нажмите «Подключение», чтобы изменить.</p>
      ) : null}
      {expanded ? (
        <>
      <p className="admin__hint">
        {import.meta.env.DEV ? (
          <>
            В разработке оставь <strong>URL пустым</strong> — админка ходит на API через прокси{' '}
            <code>/api</code>. Ключ — как <code>ADMIN_API_KEY</code> в <code>apps/api/.env</code>.
          </>
        ) : (
          <>
            URL API: твой Render (<code>https://….onrender.com</code>, без <code>/health</code>). На API (Render):{' '}
            <code>CORS_ORIGINS</code> = origin Vercel-админки, <code>ADMIN_API_KEY</code> = тот же ключ ниже.
          </>
        )}
      </p>
      <div className="field">
        <label htmlFor="api-url">URL API (необязательно локально)</label>
        <input
          id="api-url"
          value={apiUrl}
          placeholder={import.meta.env.DEV ? '/api (по умолчанию)' : 'https://your-api.onrender.com'}
          onChange={(e) => onApiUrlChange(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="admin-key">Ключ админа</label>
        <input
          id="admin-key"
          type="password"
          value={adminKey}
          autoComplete="off"
          placeholder="совпадает с ADMIN_API_KEY в apps/api/.env"
          onChange={(e) => onAdminKeyChange(e.target.value)}
        />
      </div>
      {import.meta.env.DEV ? (
        <p className="admin__hint">
          Локально по умолчанию: <code>{getDefaultAdminKey()}</code> — как в <code>apps/api/.env</code>.
        </p>
      ) : null}
      <div className="row">
        <button type="button" className="btn btn--primary" onClick={apply}>
          Сохранить и загрузить вопросы
        </button>
        {import.meta.env.DEV ? (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              const key = getDefaultAdminKey();
              onAdminKeyChange(key);
              setAdminKey(key);
            }}
          >
            Локальный ключ
          </button>
        ) : null}
        {getDefaultApiUrl() ? (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              onApiUrlChange(getDefaultApiUrl());
              setApiBase(getDefaultApiUrl());
            }}
          >
            Облачный API
          </button>
        ) : null}
        <button type="button" className="btn btn--ghost" disabled={checking} onClick={() => void runCheck()}>
          {checking ? 'Проверка…' : 'Проверить связь'}
        </button>
      </div>
        </>
      ) : null}
    </section>
  );
}

function StatusChip({ label, ok, pending }: { label: string; ok: boolean | null; pending: boolean }) {
  const cls =
    ok === true ? 'chip chip--ok' : ok === false ? 'chip chip--bad' : pending ? 'chip chip--wait' : 'chip';
  const text = ok === true ? `${label}: ок` : ok === false ? `${label}: ошибка` : `${label}: …`;
  return <span className={cls}>{text}</span>;
}

export async function checkConnection(setApi: (v: boolean) => void, setKey: (v: boolean) => void) {
  const api = await fetchHealth();
  setApi(api);
  if (!api) {
    setKey(false);
    return;
  }
  if (!getAdminKey()) {
    setKey(null);
    return;
  }
  setKey(await pingAdmin());
}