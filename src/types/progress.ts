export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';

export type CardProgress = {
  known: boolean;
  favorite: boolean;
  /** Текущий интервал повторения в днях. */
  intervalDays: number;
  /** Unix ms; null — ещё не в расписании. */
  nextReviewAt: number | null;
  /** Сколько раз отмечали «не знаю» / again. */
  lapses: number;
  lastReviewedAt: number | null;
  lastGrade?: ReviewGrade | null;
};

export type ProgressMap = Record<string, CardProgress>;

export const DEFAULT_CARD_PROGRESS: CardProgress = {
  known: false,
  favorite: false,
  intervalDays: 0,
  nextReviewAt: null,
  lapses: 0,
  lastReviewedAt: null,
  lastGrade: null,
};

export type StudyModeId =
  | 'unlearned'
  | 'learned'
  | 'random'
  | 'due'
  | 'favorites'
  | 'weak'
  | 'write'
  | 'oral'
  | 'exam'
  | 'mistakes';
