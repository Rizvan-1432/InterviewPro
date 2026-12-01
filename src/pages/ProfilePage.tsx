import { useMemo, useState } from 'react';
import { activateWaitingServiceWorker, checkForAppUpdate } from '../lib/pwaUpdate';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { CATEGORY_SHORT, categoryIdsOrdered } from '../constants/categories';
import { useQuestions, useQuestionsCatalog, useReloadQuestions } from '../hooks/useQuestionsCatalog';
import { getAdminPanelUrl, openAdminPanel } from '../lib/adminUrl';
import { CATEGORY_LABELS } from '../types';

type ProfilePageProps = {
  name: string;
  displayName: string;
  onNameChange: (name: string) => void;
  onNameCommit: () => void;
  known: Set<string>;
  onClear: () => void;
};

function initialsFromName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'IP';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ProfilePage({
  name,
  displayName,
  onNameChange,
  onNameCommit,
  known,
  onClear,
}: ProfilePageProps) {
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  const onCheckAppUpdate = async () => {
    setUpdateMsg('Проверяем…');
    const result = await checkForAppUpdate();
    if (result === 'unsupported') {
      setUpdateMsg('Откройте сайт в Chrome и установите приложение заново.');
      return;
    }
    if (result === 'waiting') {
      await activateWaitingServiceWorker();
      setUpdateMsg('Обновление найдено. Страница перезагрузится…');
      window.setTimeout(() => window.location.reload(), 600);
      return;
    }
    setUpdateMsg(
      result === 'current'
        ? 'Сейчас последняя версия. Если интерфейс старый — закройте приложение полностью и откройте снова.'
        : 'Готово.',
    );
  };
  const questions = useQuestions();
  const { state: catalogState } = useQuestionsCatalog();
  const reloadCatalog = useReloadQuestions();
  const total = questions.length;
  const learned = known.size;
  const percent = total ? Math.round((learned / total) * 100) : 0;

  const byCategory = useMemo(() => {
    return categoryIdsOrdered().map((cat) => {
      const items = questions.filter((q) => q.category === cat);
      const done = items.filter((q) => known.has(q.id)).length;
      const p = items.length ? Math.round((done / items.length) * 100) : 0;
      return { id: cat, label: CATEGORY_LABELS[cat], short: CATEGORY_SHORT[cat], done, total: items.length, p };
    });
  }, [known, questions]);

  return (
    <Screen>
      <PageHeader eyebrow="Аккаунт" title="Профиль" lede="Имя на главной и сводка прогресса по всем темам." />

      <section className="profile-hero panel panel--soft">
        <span className="profile-avatar" aria-hidden="true">
          {initialsFromName(displayName)}
        </span>
        <label className="field field--flush">
          <span className="field__label">Имя на главной</span>
          <input
            className="field__input field__input--inset"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            onBlur={onNameCommit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
            autoComplete="nickname"
            maxLength={40}
            placeholder="Как к тебе обращаться"
          />
        </label>
      </section>

      <section className="profile-progress panel" aria-labelledby="profile-progress-title">
        <h2 id="profile-progress-title" className="sr-only">
          Общий прогресс
        </h2>
        <div className="profile-progress__main">
          <div
            className="progress-ring progress-ring--home home-ring profile-progress__ring"
            style={{ '--p': percent } as React.CSSProperties}
          >
            <span className="progress-ring__value">{percent}%</span>
          </div>
          <div>
            <p className="profile-progress__stat">
              <strong>{learned}</strong> из {total} вопросов
            </p>
            <p className="profile-progress__muted">Отмечено как выученное</p>
          </div>
        </div>
      </section>

      <section className="profile-cats" aria-labelledby="profile-cats-title">
        <h2 id="profile-cats-title" className="section-title section-title--home">
          По категориям
        </h2>
        <ul className="progress-list progress-list--cards">
          {byCategory.map((row) => (
            <li key={row.id} className="progress-row-card">
              <span className="progress-row-card__icon" aria-hidden="true">
                {row.short}
              </span>
              <span className="progress-row-card__body">
                <span className="progress-row-card__head">
                  <span>{row.label}</span>
                  <span className="progress-row-card__nums">
                    {row.done}/{row.total}
                  </span>
                </span>
                <span className="progress-bar progress-bar--thin">
                  <span className="progress-bar__fill" style={{ width: `${row.p}%` }} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel panel--soft profile-pwa-update" aria-label="Обновление приложения">
        <h2 className="section-title">Версия приложения</h2>
        <p className="profile-pwa-update__hint">
          На Android обновление приходит не сразу. Нажмите проверку или подождите зелёную плашку «Обновить» внизу
          экрана.
        </p>
        <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => void onCheckAppUpdate()}>
          Проверить обновление
        </button>
        {updateMsg ? <p className="profile-pwa-update__hint">{updateMsg}</p> : null}
      </section>

      <section className="panel panel--soft profile-catalog" aria-label="Каталог вопросов">
        <h2 className="section-title">Каталог</h2>
        <p className="profile-catalog__meta">
          {catalogState.status === 'loading' ? (
            'Обновление…'
          ) : catalogState.source === 'api' ? (
            <>
              Источник: <strong>API</strong> · {total} вопросов (в т.ч. из админки)
            </>
          ) : (
            <>
              Источник: <strong>встроенный файл</strong> · {total} вопросов. Запусти{' '}
              <code>npm run dev:api</code> и нажми обновить.
            </>
          )}
        </p>
        <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => void reloadCatalog()}>
          Обновить каталог с сервера
        </button>
        <p className="profile-catalog__admin-hint">
          Если из приложения не открывается — ссылка в браузере:{' '}
          <a href={getAdminPanelUrl()} target="_blank" rel="noopener noreferrer">
            {getAdminPanelUrl()}
          </a>
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--ghost-inset profile-catalog__admin"
          onClick={() => openAdminPanel()}
        >
          Открыть админку каталога
        </button>
      </section>

      {learned > 0 ? (
        <button type="button" className="btn btn--ghost btn--ghost-inset btn--danger profile-clear" onClick={onClear}>
          Сбросить прогресс
        </button>
      ) : null}

      <p className="profile-foot">
        InterviewPro Web · v0.1 · Бакаев Ризван
      </p>
    </Screen>
  );
}