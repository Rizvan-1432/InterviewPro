import { useId, useMemo, useRef, useState } from 'react';
import {
  buildProgressBackup,
  countProgressEntries,
  downloadProgressBackup,
  mergeWouldReplace,
  parseProgressBackup,
} from '../lib/progressBackup';
import type { ProgressBackupV1 } from '../lib/progressBackup';
import type { ProgressMap } from '../types/progress';
import { activateWaitingServiceWorker, checkForAppUpdate } from '../lib/pwaUpdate';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { CATEGORY_SHORT, categoryIdsOrdered } from '../constants/categories';
import { useQuestions, useQuestionsCatalog, useReloadQuestions } from '../hooks/useQuestionsCatalog';
import { DailyGoalSettings } from '../components/DailyGoalSettings';
import { StudyStatsPanel } from '../components/StudyStatsPanel';
import { describeCatalogForProfile } from '../lib/catalogStatus';
import { computeStudyStats } from '../lib/practiceStats';
import { countDue } from '../utils/studyDeck';
import { ProfileAccountPanel } from '../components/ProfileAccountPanel';
import { getAdminPanelUrl, openAdminPanel } from '../lib/adminUrl';
import { CATEGORY_LABELS } from '../types';
import { ruCount, ruQuestions } from '../utils/ruPlural';
import { computeCategoryPerformance } from '../lib/categoryPerformance';

export type ProfileAccountSyncProps = {
  syncStatus: string | null;
  syncing: boolean;
  onPushNow: () => void;
  onPullFromServer: () => void;
};

type ProfilePageProps = {
  name: string;
  displayName: string;
  progress: ProgressMap;
  onNameChange: (name: string) => void;
  onNameCommit: () => void;
  known: Set<string>;
  onClear: () => void;
  onRestoreBackup: (backup: ProgressBackupV1) => void;
  accountSync: ProfileAccountSyncProps;
  onRepeatMistakes: () => void;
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
  progress,
  onClear,
  onRestoreBackup,
  accountSync,
  onRepeatMistakes,
}: ProfilePageProps) {
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [goalTick, setGoalTick] = useState(0);
  const importInputRef = useRef<HTMLInputElement>(null);
  const importInputId = useId();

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
  const dueCount = useMemo(() => countDue(questions, progress), [questions, progress]);
  const studyStats = useMemo(
    () => computeStudyStats(questions, progress, dueCount),
    [dueCount, progress, questions, goalTick],
  );

  const progressEntries = countProgressEntries(progress);
  const categoryPerformance = useMemo(
    () => computeCategoryPerformance(questions, progress),
    [progress, questions],
  );
  const weakCount = categoryPerformance.reduce((sum, row) => sum + row.weakQuestionIds.length, 0);

  const onExportBackup = () => {
    setBackupMsg(null);
    const backup = buildProgressBackup(progress, name);
    downloadProgressBackup(backup);
    setBackupMsg(
      `Файл сохранён: ${ruCount(progressEntries, 'запись', 'записи', 'записей')} прогресса, имя и «продолжить», если было.`,
    );
  };

  const onPickImportFile = () => {
    setBackupMsg(null);
    importInputRef.current?.click();
  };

  const onImportFile = async (file: File | undefined) => {
    if (!file) return;
    setBackupMsg('Читаем файл…');
    try {
      const text = await file.text();
      const parsed = parseProgressBackup(text);
      if (!parsed.ok) {
        setBackupMsg(parsed.error);
        return;
      }
      const entries = countProgressEntries(parsed.data.progress);
      if (entries === 0) {
        setBackupMsg('В файле нет данных прогресса.');
        return;
      }
      const replace = mergeWouldReplace(progress);
      const ok = window.confirm(
        replace
          ? `Заменить текущий прогресс (${ruCount(progressEntries, 'запись', 'записи', 'записей')}) на резервную копию (${ruCount(entries, 'запись', 'записи', 'записей')})?`
          : `Восстановить прогресс из файла (${ruCount(entries, 'запись', 'записи', 'записей')})?`,
      );
      if (!ok) {
        setBackupMsg('Импорт отменён.');
        return;
      }
      onRestoreBackup(parsed.data);
      setBackupMsg(`Готово: восстановлено ${ruCount(entries, 'запись', 'записи', 'записей')}.`);
    } catch {
      setBackupMsg('Не удалось прочитать файл.');
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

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
              <strong>{learned}</strong> из {ruQuestions(total)}
            </p>
            <p className="profile-progress__muted">Отмечено как выученное</p>
          </div>
        </div>
      </section>

      <ProfileAccountPanel
        defaultDisplayName={displayName}
        syncStatus={accountSync.syncStatus}
        syncing={accountSync.syncing}
        onPushNow={accountSync.onPushNow}
        onPullFromServer={accountSync.onPullFromServer}
      />

      <DailyGoalSettings onChange={() => setGoalTick((t) => t + 1)} />

      <StudyStatsPanel stats={studyStats} variant="profile" />

      <section className="profile-weak panel" aria-labelledby="profile-weak-title">
        <h2 id="profile-weak-title" className="section-title">
          Слабые места по категориям
        </h2>
        <p className="profile-weak__hint">
          Считаем промахи и оценки «сложно» по уже разобранным карточкам. Точность — доля уверенных ответов.
        </p>
        <ul className="progress-list progress-list--cards">
          {categoryPerformance.map((row) => (
            <li key={row.id} className="progress-row-card">
              <span className="progress-row-card__body">
                <span className="progress-row-card__head">
                  <span>{row.label}</span>
                  <span className="progress-row-card__nums">
                    {row.reviewed === 0 ? 'ещё нет оценок' : `${row.accuracy}% · промахов ${row.misses}`}
                  </span>
                </span>
                <span className="progress-bar progress-bar--thin">
                  <span className="progress-bar__fill" style={{ width: `${row.accuracy}%` }} />
                </span>
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn btn--primary"
          disabled={weakCount === 0}
          onClick={onRepeatMistakes}
        >
          Повторить сложные вопросы
        </button>
        {weakCount === 0 ? (
          <p className="profile-weak__hint">Пока нет сложных вопросов — сначала оцените несколько карточек.</p>
        ) : (
          <p className="profile-weak__hint">В повторе: {ruQuestions(weakCount)}.</p>
        )}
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

      <section className="panel panel--soft profile-backup" aria-labelledby="profile-backup-title">
        <h2 id="profile-backup-title" className="section-title">
          Резервная копия
        </h2>
        <p className="profile-backup__hint">
          Сохраните прогресс, имя и точку «Продолжить» в JSON-файл — при смене телефона или переустановке PWA
          можно восстановить данные.
        </p>
        <div className="profile-backup__actions">
          <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={onExportBackup}>
            Скачать JSON
          </button>
          <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={onPickImportFile}>
            Восстановить из файла
          </button>
        </div>
        <input
          ref={importInputRef}
          id={importInputId}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => void onImportFile(e.target.files?.[0])}
        />
        {backupMsg ? <p className="profile-backup__status" role="status">{backupMsg}</p> : null}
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
        <p className="profile-catalog__meta">{describeCatalogForProfile(catalogState, total)}</p>
        {catalogState.status !== 'loading' && total === 0 ? (
          <p className="profile-catalog__hint">
            Каталог пуст или не загружен. Проверьте интернет, нажмите «Обновить каталог» или добавьте вопросы в
            админке.
          </p>
        ) : null}
        <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => void reloadCatalog()}>
          Обновить каталог с сервера
        </button>
        <p className="profile-catalog__admin-hint">
          Если из приложения не открывается — ссылка в браузере:{' '}
          <a className="profile-catalog__admin-url" href={getAdminPanelUrl()} target="_blank" rel="noopener noreferrer">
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