import { getTodayReviewCount } from './practiceStats';

const GOAL_KEY = 'it-interview.daily-goal';

export const DAILY_GOAL_OPTIONS = [1, 3, 5, 10] as const;
export type DailyGoalOption = (typeof DAILY_GOAL_OPTIONS)[number];

export const DEFAULT_DAILY_GOAL: DailyGoalOption = 3;

export type DailyGoalSnapshot = {
  target: DailyGoalOption;
  /** Всего оценок в практике за сегодня (может быть больше цели). */
  today: number;
  /** Для полоски и подписи X/Y — не больше цели. */
  todayTowardGoal: number;
  met: boolean;
  remaining: number;
  progressPct: number;
};

function isGoalOption(n: number): n is DailyGoalOption {
  return (DAILY_GOAL_OPTIONS as readonly number[]).includes(n);
}

export function loadDailyGoalTarget(): DailyGoalOption {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return DEFAULT_DAILY_GOAL;
    const n = parseInt(raw, 10);
    return isGoalOption(n) ? n : DEFAULT_DAILY_GOAL;
  } catch {
    return DEFAULT_DAILY_GOAL;
  }
}

export function saveDailyGoalTarget(target: DailyGoalOption) {
  localStorage.setItem(GOAL_KEY, String(target));
}

export function computeDailyGoal(now = Date.now()): DailyGoalSnapshot {
  const target = loadDailyGoalTarget();
  const today = getTodayReviewCount(now);
  const todayTowardGoal = Math.min(today, target);
  const met = today >= target;
  const remaining = Math.max(0, target - todayTowardGoal);
  const progressPct = target
    ? Math.min(100, Math.round((todayTowardGoal / target) * 100))
    : 100;
  return { target, today, todayTowardGoal, met, remaining, progressPct };
}

export function exportDailyGoalForBackup(): DailyGoalOption {
  return loadDailyGoalTarget();
}

export function importDailyGoalFromBackup(target: number | undefined) {
  if (target == null || !isGoalOption(target)) return;
  saveDailyGoalTarget(target);
}