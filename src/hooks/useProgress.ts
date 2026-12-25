import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CardProgress, ProgressMap, ReviewGrade } from '../types/progress';
import { DEFAULT_CARD_PROGRESS } from '../types/progress';
import { recordPracticeReview } from '../lib/practiceStats';
import { applyReviewGrade } from '../utils/spacedRepetition';

const PROGRESS_KEY = 'it-interview.progress';
const LEGACY_KNOWN_KEY = 'it-interview.known';

function normalizeCard(raw: Partial<CardProgress> | undefined): CardProgress {
  return {
    known: Boolean(raw?.known),
    favorite: Boolean(raw?.favorite),
    intervalDays: typeof raw?.intervalDays === 'number' ? Math.max(0, raw.intervalDays) : 0,
    nextReviewAt: typeof raw?.nextReviewAt === 'number' ? raw.nextReviewAt : null,
    lapses: typeof raw?.lapses === 'number' ? Math.max(0, raw.lapses) : 0,
    lastReviewedAt: typeof raw?.lastReviewedAt === 'number' ? raw.lastReviewedAt : null,
    lastGrade:
      raw?.lastGrade === 'again' || raw?.lastGrade === 'hard' || raw?.lastGrade === 'good' || raw?.lastGrade === 'easy'
        ? raw.lastGrade
        : null,
  };
}

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressMap;
      const next: ProgressMap = {};
      for (const [id, value] of Object.entries(parsed)) {
        next[id] = normalizeCard(value);
      }
      return next;
    }
  } catch {
    /* fall through to legacy */
  }

  try {
    const legacy = localStorage.getItem(LEGACY_KNOWN_KEY);
    if (!legacy) return {};
    const ids = JSON.parse(legacy) as string[];
    const migrated: ProgressMap = {};
    const now = Date.now();
    for (const id of ids) {
      migrated[id] = {
        ...DEFAULT_CARD_PROGRESS,
        known: true,
        intervalDays: 7,
        nextReviewAt: now + 7 * 24 * 60 * 60 * 1000,
        lastReviewedAt: now,
      };
    }
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return {};
  }
}

function saveProgress(map: ProgressMap) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  const knownIds = Object.entries(map)
    .filter(([, p]) => p.known)
    .map(([id]) => id);
  localStorage.setItem(LEGACY_KNOWN_KEY, JSON.stringify(knownIds));
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const known = useMemo(() => {
    const set = new Set<string>();
    for (const [id, card] of Object.entries(progress)) {
      if (card.known) set.add(id);
    }
    return set;
  }, [progress]);

  const favorites = useMemo(() => {
    const set = new Set<string>();
    for (const [id, card] of Object.entries(progress)) {
      if (card.favorite) set.add(id);
    }
    return set;
  }, [progress]);

  const toggleKnown = useCallback((id: string) => {
    setProgress((prev) => {
      const current = prev[id] ?? { ...DEFAULT_CARD_PROGRESS };
      const nextKnown = !current.known;
      const now = Date.now();
      const updated: CardProgress = nextKnown
        ? {
            ...current,
            known: true,
            intervalDays: Math.max(current.intervalDays, 4),
            nextReviewAt: now + Math.max(current.intervalDays, 4) * 24 * 60 * 60 * 1000,
            lastReviewedAt: now,
          }
        : {
            ...current,
            known: false,
            intervalDays: 0,
            nextReviewAt: now,
          };
      return { ...prev, [id]: updated };
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setProgress((prev) => {
      const current = prev[id] ?? { ...DEFAULT_CARD_PROGRESS };
      return {
        ...prev,
        [id]: { ...current, favorite: !current.favorite },
      };
    });
  }, []);

  const rate = useCallback((id: string, grade: ReviewGrade) => {
    recordPracticeReview(grade);
    setProgress((prev) => ({
      ...prev,
      [id]: applyReviewGrade(prev[id], grade),
    }));
  }, []);

  const clear = useCallback(() => setProgress({}), []);

  const replaceProgress = useCallback((map: ProgressMap) => {
    const next: ProgressMap = {};
    for (const [id, value] of Object.entries(map)) {
      next[id] = normalizeCard(value);
    }
    setProgress(next);
  }, []);

  const getCard = useCallback(
    (id: string): CardProgress => progress[id] ?? { ...DEFAULT_CARD_PROGRESS },
    [progress],
  );

  return {
    progress,
    known,
    favorites,
    toggleKnown,
    toggleFavorite,
    rate,
    clear,
    replaceProgress,
    getCard,
  };
}
