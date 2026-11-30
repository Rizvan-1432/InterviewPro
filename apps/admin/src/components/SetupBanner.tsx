export function SetupBanner() {
  return (
    <section className="panel panel--warn" role="status">
      <h2 className="panel__title">Сервер не отвечает</h2>
      <p className="admin__hint">В отдельных терминалах из корня проекта:</p>
      <ol className="setup-list">
        <li>
          <code>npm run db:up</code> — Postgres (нужен Docker Desktop)
        </li>
        <li>
          <code>npm run db:setup</code> — таблицы и первые вопросы
        </li>
        <li>
          <code>npm run dev:api</code> — API на порту 3000
        </li>
      </ol>
      <p className="admin__hint">
        Или одной командой (если установлен Docker): <code>npm run dev:stack</code>
      </p>
    </section>
  );
}