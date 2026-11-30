export function SetupBanner() {
  const cloudApi = import.meta.env.VITE_API_URL?.trim();
  return (
    <section className="panel panel--warn" role="status">
      <h2 className="panel__title">Сервер не отвечает</h2>
      {import.meta.env.DEV ? (
        <>
          <p className="admin__hint">
            <strong>Локально</strong> (поле URL пустое или <code>/api</code>) — нужен API на порту{' '}
            <code>3000</code>:
          </p>
          <ol className="setup-list">
            <li>
              <code>npm run db:up</code> — Postgres (Docker Desktop)
            </li>
            <li>
              <code>npm run db:setup</code> — один раз
            </li>
            <li>
              <code>npm run dev:api</code> — в <strong>другом</strong> терминале
            </li>
          </ol>
          <p className="admin__hint">
            Или одной командой: <code>npm run dev:stack</code> (API + админка + тренажёр).
          </p>
          {cloudApi ? (
            <p className="admin__hint">
              <strong>Без Docker:</strong> в поле URL API вставь{' '}
              <code>{cloudApi.replace(/\/$/, '')}</code>, ключ{' '}
              <code>change-me-local-admin-key</code> → «Сохранить и загрузить вопросы».
            </p>
          ) : null}
        </>
      ) : (
        <p className="admin__hint">
          Проверь URL API (<code>https://….onrender.com</code>) и ключ как на Render. Нажми «Сохранить и загрузить
          вопросы».
        </p>
      )}
    </section>
  );
}