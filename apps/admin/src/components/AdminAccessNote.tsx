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
        Открой эту страницу в <strong>Chrome</strong> (Android) или <strong>Safari</strong> (iPhone): меню →{' '}
        <strong>«Установить приложение»</strong> / <strong>«На экран Домой»</strong>. Получится ярлык{' '}
        <strong>IP Admin</strong> отдельно от тренажёра.
      </p>
      <p className="admin__hint">
        Тренажёр ставится с главной: <a href={appUrl}>{appUrl}</a>
      </p>
    </section>
  );
}