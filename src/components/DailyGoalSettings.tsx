import { useState } from 'react';
import {
  DAILY_GOAL_OPTIONS,
  type DailyGoalOption,
  loadDailyGoalTarget,
  saveDailyGoalTarget,
} from '../lib/dailyGoal';

type DailyGoalSettingsProps = {
  onChange?: () => void;
};

export function DailyGoalSettings({ onChange }: DailyGoalSettingsProps) {
  const [target, setTarget] = useState<DailyGoalOption>(() => loadDailyGoalTarget());

  const pick = (value: DailyGoalOption) => {
    setTarget(value);
    saveDailyGoalTarget(value);
    onChange?.();
  };

  return (
    <section className="panel panel--soft daily-goal-settings" aria-labelledby="daily-goal-settings-title">
      <h2 id="daily-goal-settings-title" className="section-title">
        Дневная цель
      </h2>
      <p className="daily-goal-settings__hint">
        Сколько карточек с оценкой хотите разбирать в день. Считаются только ответы в режимах практики.
      </p>
      <ul className="daily-goal-settings__options" role="list">
        {DAILY_GOAL_OPTIONS.map((n) => (
          <li key={n}>
            <button
              type="button"
              className={
                target === n
                  ? 'daily-goal-settings__chip daily-goal-settings__chip--on'
                  : 'daily-goal-settings__chip'
              }
              aria-pressed={target === n}
              onClick={() => pick(n)}
            >
              {n} в день
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}