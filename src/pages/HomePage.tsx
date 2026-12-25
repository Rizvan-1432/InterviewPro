import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_ORDER, CATEGORY_SHORT, categoryIdsOrdered } from '../constants/categories';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import { CATEGORY_LABELS } from '../types';
import type { AppTab } from '../components/BottomNav';
import { AppLogo } from '../components/AppLogo';
import { Screen } from '../components/Screen';
import type {
  CategoryContinueSnapshot,
  HomeContinue,
  StudyContinueSnapshot,
} from '../lib/continueLearning';
import type { ProgressMap, StudyModeId } from '../types/progress';
import { DailyGoalCard } from '../components/DailyGoalCard';
import { StudyStatsPanel } from '../components/StudyStatsPanel';
import { computeDailyGoal } from '../lib/dailyGoal';
import { PRACTICE_STATS_STORAGE_KEY } from '../lib/practiceStats';
import { computeStudyStats } from '../lib/practiceStats';
import { computeWeakTopics, countDue } from '../utils/studyDeck';
import { ruCards, ruCount, ruPlural } from '../utils/ruPlural';

type HomePageProps = {
  displayName: string;
  known: Set<string>;
  progress: ProgressMap;
  continueLearning: HomeContinue | null;
  onContinueStudy: (snapshot: StudyContinueSnapshot) => void;
  onContinueCategory: (snapshot: CategoryContinueSnapshot) => void;
  onGoTab: (tab: AppTab) => void;
  onGoStudy: (mode?: StudyModeId) => void;
};

function hintForProgress(percent: number, left: number, due: number): string {
  if (due > 0) return `На сегодня ${ruCards(due)} к повтору — лучше разобрать их в первую очередь.`;
  if (left === 0) return 'Все вопросы в базе отмечены — время углубиться в практику и экзамены.';
  if (percent === 0) return 'Пара вопросов в день — и к собесу вы придёте увереннее.';
  if (percent < 35) return 'Отличное начало. Закрепите темы, где осталось больше всего.';
  if (percent < 70) return 'Вы на полпути. Чередуйте категории, чтобы не забывать материал.';
  return 'Сильный прогресс. Повторите слабые блоки перед реальным интервью.';
}

export function HomePage({
  displayName,
  known,
  progress,
  continueLearning,
  onContinueStudy,
  onContinueCategory,
  onGoTab,
  onGoStudy,
}: HomePageProps) {
  const questions = useQuestions();
  const total = questions.length;
  const learned = known.size;
  const percent = total ? Math.round((learned / total) * 100) : 0;
  const left = total - learned;
  const categoryCount = categoryIdsOrdered().length;
  const dueCount = useMemo(() => countDue(questions, progress), [questions, progress]);
  const [statsTick, setStatsTick] = useState(0);
  const dailyGoal = useMemo(() => computeDailyGoal(), [statsTick]);
  const studyStats = useMemo(
    () => computeStudyStats(questions, progress, dueCount),
    [dueCount, progress, questions, statsTick],
  );

  useEffect(() => {
    const bump = () => setStatsTick((t) => t + 1);
    const onStorage = (e: StorageEvent) => {
      if (e.key === PRACTICE_STATS_STORAGE_KEY || e.key === 'it-interview.daily-goal') bump();
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') bump();
    };
    window.addEventListener('interviewpro-practice-stats', bump);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('interviewpro-practice-stats', bump);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  const weakTopics = useMemo(() => computeWeakTopics(questions, progress, 3), [questions, progress]);

  const focus = useMemo(() => {
    if (weakTopics.length > 0) {
      return weakTopics.map((c) => ({
        id: c.id,
        step: CATEGORY_ORDER.indexOf(c.id) + 1,
        label: c.label,
        short: CATEGORY_SHORT[c.id],
        done: c.done,
        total: c.total,
        left: c.left,
        catPercent: c.percent,
      }));
    }
    return categoryIdsOrdered()
      .map((id) => {
        const items = questions.filter((q) => q.category === id);
        const done = items.filter((q) => known.has(q.id)).length;
        const catPercent = items.length ? Math.round((done / items.length) * 100) : 0;
        return {
          id,
          step: CATEGORY_ORDER.indexOf(id) + 1,
          label: CATEGORY_LABELS[id],
          short: CATEGORY_SHORT[id],
          done,
          total: items.length,
          left: items.length - done,
          catPercent,
        };
      })
      .filter((c) => c.left > 0)
      .sort((a, b) => a.step - b.step)
      .slice(0, 3);
  }, [known, questions, weakTopics]);

  const hint = hintForProgress(percent, left, dueCount);

  return (
    <Screen>
    <div className="home">

      <header className="home-header">
        <div className="home-header__brand">
          <AppLogo size={40} className="home-header__logo" />
          <span className="home-header__eyebrow">InterviewPro</span>
        </div>
        <h1 className="home-header__title">
          Привет, <span className="home-header__name">{displayName}</span>
        </h1>
        <p className="home-header__lede">{hint}</p>
      </header>

      {continueLearning ? (
        <section className="home-continue" aria-labelledby="home-continue-title">
          <h2 id="home-continue-title" className="sr-only">
            Продолжить обучение
          </h2>
          <button
            type="button"
            className="home-continue__btn"
            onClick={() =>
              continueLearning.kind === 'study'
                ? onContinueStudy(continueLearning.snapshot)
                : onContinueCategory(continueLearning.snapshot)
            }
          >
            <span className="home-continue__kicker">Продолжить</span>
            <span className="home-continue__title">{continueLearning.title}</span>
            <span className="home-continue__meta">{continueLearning.subtitle}</span>
          </button>
        </section>
      ) : null}

      <section className="home-panel" aria-labelledby="home-progress-title">
        <h2 id="home-progress-title" className="sr-only">
          Ваш прогресс
        </h2>
        <div className="home-panel__main">
          <div
            className="home-ring progress-ring progress-ring--home"
            style={{ '--p': percent } as React.CSSProperties}
          >
            <span className="progress-ring__value">{percent}%</span>
          </div>
          <div className="home-panel__copy">
            <p className="home-panel__stat">
              Выучено <strong>{learned}</strong> из {total}
            </p>
            <p className="home-panel__muted">
              Осталось {left} · к повтору {dueCount}
            </p>
          </div>
        </div>

        <ul className="home-metrics">
          <li className="home-metric">
            <span className="home-metric__value">{categoryCount}</span>
            <span className="home-metric__label">{ruPlural(categoryCount, 'категория', 'категории', 'категорий')}</span>
          </li>
          <li className="home-metric">
            <span className="home-metric__value">{learned}</span>
            <span className="home-metric__label">в памяти</span>
          </li>
          <li className="home-metric">
            <span className="home-metric__value">{dueCount}</span>
            <span className="home-metric__label">к повтору</span>
          </li>
        </ul>

        <div className="home-panel__actions">
          <button type="button" className="btn btn--primary btn--shine" onClick={() => onGoStudy(dueCount > 0 ? 'due' : 'unlearned')}>
            {dueCount > 0 ? 'К повтору' : 'Начать практику'}
          </button>
          <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => onGoTab('categories')}>
            Категории
          </button>
        </div>
      </section>

      <DailyGoalCard goal={dailyGoal} onGoStudy={onGoStudy} />

      <StudyStatsPanel stats={studyStats} variant="home" />

      {focus.length > 0 ? (
        <section className="home-focus" aria-labelledby="home-focus-title">
          <div className="home-focus__head">
            <h2 id="home-focus-title" className="section-title section-title--home">
              Слабые темы
            </h2>
            <button type="button" className="home-focus__link" onClick={() => onGoStudy('weak')}>
              Тренировать
            </button>
          </div>
          <ul className="home-focus__list">
            {focus.map((c) => (
              <li key={c.id}>
                <button type="button" className="home-focus-card" onClick={() => onGoStudy('weak')}>
                  <span className="home-focus-card__step" aria-hidden="true">
                    {c.step}
                  </span>
                  <span className="home-focus-card__icon" aria-hidden="true">
                    {c.short}
                  </span>
                  <span className="home-focus-card__body">
                    <span className="home-focus-card__title">{c.label}</span>
                    <span className="home-focus-card__meta">
                      {c.done} из {c.total} · {ruCount(c.left, 'новый', 'новых', 'новых')}
                    </span>
                    <span className="progress-bar progress-bar--thin home-focus-card__bar">
                      <span
                        className="progress-bar__fill"
                        style={{ width: `${c.catPercent}%` }}
                      />
                    </span>
                  </span>
                  <span className="home-focus-card__chevron" aria-hidden="true">
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="home-done">
          <p className="home-done__title">База пройдена</p>
          <p className="home-done__text">Запустите экзамен или повтор по интервалам.</p>
          <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => onGoStudy('exam')}>
            Мини-экзамен
          </button>
        </section>
      )}
    </div>
    </Screen>
  );
}
