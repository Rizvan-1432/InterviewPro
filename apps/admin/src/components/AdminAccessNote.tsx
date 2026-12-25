import type { ReactNode } from 'react';

/** Как установить админку как отдельное PWA. */
function UrlText({ url }: { url: string }): ReactNode {
  const parts = url.split(/(?<=[/:?#&=._-])/);
  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part}-${index}`}>
          {part}
          {index < parts.length - 1 ? <wbr /> : null}
        </span>
      ))}
    </>
  );
}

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
        Тренажёр ставится с главной:{' '}
        <a href={appUrl} className="admin-access-note__url">
          <UrlText url={appUrl} />
        </a>
      </p>
    </section>
  );
}
