import type { Question } from '../types';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import type { ProgressMap, ReviewGrade } from '../types/progress';

export const PRACTICE_STATS_STORAGE_KEY = 'it-interview.practice-stats';

const STATS_KEY = PRACTICE_STATS_STORAGE_KEY;

export type DayPracticeStats = {
  date: string;
  reviews: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
};

type PracticeStatsStore = {
  days: DayPracticeStats[];
};

function formatDay(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyDay(date: string): DayPracticeStats {
  return { date, reviews: 0, again: 0, hard: 0, good: 0, easy: 0 };
}

function loadStats(): PracticeStatsStore {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { days: [] };
    const parsed = JSON.parse(raw) as PracticeStatsStore;
    if (!Array.isArray(parsed.days)) return { days: [] };
    return { days: parsed.days.filter((d) => d && typeof d.date === 'string') };
  } catch {
    return { days: [] };
  }
}

function saveStats(store: PracticeStatsStore) {
  const cutoff = formatDay(Date.now() - 13 * 24 * 60 * 60 * 1000);
  const days = store.days.filter((d) => d.date >= cutoff).sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(STATS_KEY, JSON.stringify({ days }));
}

export function recordPracticeReview(grade: ReviewGrade, now = Date.now()) {
  const date = formatDay(now);
  const store = loadStats();
  let row = store.days.find((d) => d.date === date);
  if (!row) {
    row = emptyDay(date);
    store.days.push(row);
  }
  row.reviews += 1;
  row[grade] += 1;
  saveStats(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('interviewpro-practice-stats'));
  }
}

export function clearPracticeStats() {
  localStorage.removeItem(STATS_KEY);
}

export function getTodayReviewCount(now = Date.now()): number {
  const date = formatDay(now);
  const store = loadStats();
  return store.days.find((d) => d.date === date)?.reviews ?? 0;
}

export type WeekGradeTotals = {
  reviews: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
};

export type CategoryWeekActivity = {
  id: Exclude<CategoryId, 'all'>;
  label: string;
  reviews: number;
};

export type StudyStatsSummary = {
  week: WeekGradeTotals;
  streakDays: number;
  activeDaysThisWeek: number;
  dueSoon: number;
  totalLapses: number;
  categoriesThisWeek: CategoryWeekActivity[];
};

function sumWeek(days: DayPracticeStats[]): WeekGradeTotals {
  const totals: WeekGradeTotals = { reviews: 0, again: 0, hard: 0, good: 0, easy: 0 };
  for (const d of days) {
    totals.reviews += d.reviews;
    totals.again += d.again;
    totals.hard += d.hard;
    totals.good += d.good;
    totals.easy += d.easy;
  }
  return totals;
}

function computeStreak(days: DayPracticeStats[], now = Date.now()): number {
  const active = new Set(days.filter((d) => d.reviews > 0).map((d) => d.date));
  let streak = 0;
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);

  const has = (dateStr: string) => active.has(dateStr);

  const today = formatDay(cursor.getTime());
  if (!has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 365; i += 1) {
    const key = formatDay(cursor.getTime());
    if (!has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeStudyStats(
  questions: Question[],
  progress: ProgressMap,
  dueCount: number,
  now = Date.now(),
): StudyStatsSummary {
  const store = loadStats();
  const weekStart = formatDay(now - 6 * 24 * 60 * 60 * 1000);
  const weekDays = store.days.filter((d) => d.date >= weekStart);

  const weekMs = now - 6 * 24 * 60 * 60 * 1000;
  const byCat = new Map<Exclude<CategoryId, 'all'>, number>();
  let totalLapses = 0;

  for (const q of questions) {
    const p = progress[q.id];
    if (!p) continue;
    totalLapses += p.lapses ?? 0;
    if (p.lastReviewedAt != null && p.lastReviewedAt >= weekMs) {
      byCat.set(q.category, (byCat.get(q.category) ?? 0) + 1);
    }
  }

  const categoriesThisWeek = [...byCat.entries()]
    .map(([id, reviews]) => ({
      id,
      label: CATEGORY_LABELS[id],
      reviews,
    }))
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 4);

  return {
    week: sumWeek(weekDays),
    streakDays: computeStreak(store.days, now),
    activeDaysThisWeek: weekDays.filter((d) => d.reviews > 0).length,
    dueSoon: dueCount,
    totalLapses,
    categoriesThisWeek,
  };
}

export function exportPracticeStatsForBackup(): PracticeStatsStore {
  return loadStats();
}

export function importPracticeStatsFromBackup(store: PracticeStatsStore | undefined) {
  if (!store?.days?.length) {
    clearPracticeStats();
    return;
  }
  saveStats(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('interviewpro-practice-stats'));
  }
}