import type { CardProgress, ReviewGrade } from '../types/progress';
import { DEFAULT_CARD_PROGRESS } from '../types/progress';

const DAY_MS = 24 * 60 * 60 * 1000;

function dayOffset(days: number, from = Date.now()): number {
  return from + Math.max(0, days) * DAY_MS;
}

/** Простая схема интервалов без внешних библиотек. */
export function applyReviewGrade(prev: CardProgress | undefined, grade: ReviewGrade, now = Date.now()): CardProgress {
  const base = prev ?? { ...DEFAULT_CARD_PROGRESS };
  const currentInterval = Math.max(0, base.intervalDays);

  if (grade === 'again') {
    return {
      ...base,
      known: false,
      intervalDays: 0,
      nextReviewAt: now,
      lapses: base.lapses + 1,
      lastReviewedAt: now,
      lastGrade: grade,
    };
  }

  if (grade === 'hard') {
    const nextDays = currentInterval <= 0 ? 1 : Math.max(1, Math.round(currentInterval * 1.2));
    return {
      ...base,
      known: nextDays >= 2,
      intervalDays: nextDays,
      nextReviewAt: dayOffset(nextDays, now),
      lastReviewedAt: now,
      lastGrade: grade,
    };
  }

  if (grade === 'good') {
    const nextDays = currentInterval <= 0 ? 2 : Math.max(2, Math.round(currentInterval * 2));
    return {
      ...base,
      known: true,
      intervalDays: nextDays,
      nextReviewAt: dayOffset(nextDays, now),
      lastReviewedAt: now,
      lastGrade: grade,
    };
  }

  // easy
  const nextDays = currentInterval <= 0 ? 4 : Math.max(4, Math.round(currentInterval * 2.5));
  return {
    ...base,
    known: true,
    intervalDays: nextDays,
    nextReviewAt: dayOffset(nextDays, now),
    lastReviewedAt: now,
    lastGrade: grade,
  };
}

export function isDue(card: CardProgress | undefined, now = Date.now()): boolean {
  if (!card) return true;
  if (card.nextReviewAt == null) return !card.known;
  return card.nextReviewAt <= now;
}

export function formatIntervalHint(days: number): string {
  if (days <= 0) return 'сейчас';
  if (days === 1) return 'через 1 день';
  if (days < 5) return `через ${days} дня`;
  return `через ${days} дней`;
}
