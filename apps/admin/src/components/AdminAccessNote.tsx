/** Как установить админку как отдельное PWA. */
export function AdminAccessNote() {
  const appUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/`
      : 'https://interviewpro-gamma.vercel.app/';

  return (
    <section className="panel panel--info admin-access-note" aria-label="Установка админки">
      <h2 className="panel__title">Установить админку на экран</h2>
      <p className="admin__hint">
        <strong>Телефон:</strong> открой ссылку в <strong>Safari / Chrome</strong> (не из ярлыка тренажёра). Пустой экран
        — очисти данные сайта или открой{' '}
        <strong>
          <a href={`${typeof window !== 'undefined' ? window.location.origin : ''}/admin/index.html?_=1`}>
            /admin/index.html
          </a>
        </strong>{' '}
        заново.
      </p>
      <p className="admin__hint">
        Ярлык <strong>IP Admin</strong>: меню → <strong>«На экран Домой»</strong> / <strong>«Установить»</strong>{' '}
        (отдельно от тренажёра).
      </p>
      <p className="admin__hint">
        Тренажёр ставится с главной: <a href={appUrl}>{appUrl}</a>
      </p>
    </section>
  );
}