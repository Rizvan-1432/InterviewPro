import type { DailyGoalSnapshot } from '../lib/dailyGoal';
import type { StudyModeId } from '../types/progress';
import { ruCount, ruGrades } from '../utils/ruPlural';

type DailyGoalCardProps = {
  goal: DailyGoalSnapshot;
  onGoStudy: (mode?: StudyModeId) => void;
};

export function DailyGoalCard({ goal, onGoStudy }: DailyGoalCardProps) {
  const { target, today, todayTowardGoal, met, remaining, progressPct } = goal;
  const extraToday = Math.max(0, today - target);

  return (
    <section
      className={met ? 'daily-goal daily-goal--done' : 'daily-goal'}
      aria-labelledby="daily-goal-title"
    >
      <div className="daily-goal__head">
        <h2 id="daily-goal-title" className="daily-goal__title">
          Цель на сегодня
        </h2>
        <span className="daily-goal__count">
          {todayTowardGoal}/{target}
        </span>
      </div>
      <div
        className="daily-goal__track"
        role="progressbar"
        aria-label="Прогресс дневной цели"
        aria-valuenow={todayTowardGoal}
        aria-valuemin={0}
        aria-valuemax={target}
      >
        <span className="daily-goal__fill" style={{ width: `${Math.max(progressPct, met ? 100 : 4)}%` }} />
      </div>
      {met ? (
        <p className="daily-goal__text daily-goal__text--done">
          Цель выполнена
          {extraToday > 0 ? (
            <>
              {' '}
              — сегодня <strong>{ruGrades(today)}</strong> (+{extraToday} сверх цели).
            </>
          ) : (
            ' — отличная дисциплина.'
          )}{' '}
          Можно закрепить повтором или экзаменом.
        </p>
      ) : (
        <p className="daily-goal__text">
          Ещё <strong>{ruCount(remaining, 'карточка', 'карточки', 'карточек')}</strong> в практике до цели.
        </p>
      )}
      <button
        type="button"
        className={met ? 'btn btn--ghost btn--ghost-inset daily-goal__btn' : 'btn btn--primary btn--shine daily-goal__btn'}
        onClick={() => onGoStudy(met ? 'exam' : 'unlearned')}
      >
        {met ? 'Мини-экзамен' : 'К цели'}
      </button>
    </section>
  );
}