/** Подсказка: админка — веб-страница, не отдельное PWA. */
export function AdminAccessNote() {
  const appUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/`
      : 'https://interviewpro-gamma.vercel.app/';

  return (
    <section className="panel panel--info admin-access-note" aria-label="Как открывать админку">
      <h2 className="panel__title">Админку нельзя «установить» как приложение</h2>
      <p className="admin__hint">
        На телефоне браузер предлагает установить только <strong>тренажёр</strong> с главной страницы.
        Админ-панель открывай в <strong>Chrome / Safari</strong> по ссылке или закладке — без «Установить
        приложение».
      </p>
      <p className="admin__hint">
        Установить тренажёр: <a href={appUrl}>{appUrl}</a> → меню → «Установить приложение». Затем в
        тренажёре: <strong>Профиль → Открыть админку каталога</strong>.
      </p>
    </section>
  );
}