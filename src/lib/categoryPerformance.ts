import { categoryIdsOrdered } from '../constants/categories';
import type { Question } from '../types';
import { CATEGORY_LABELS } from '../types';
import type { ProgressMap } from '../types/progress';

export type CategoryPerformanceRow = {
  id: Question['category'];
  label: string;
  reviewed: number;
  hits: number;
  misses: number;
  accuracy: number;
  weakQuestionIds: string[];
};

function isHit(progress: ProgressMap[string] | undefined): boolean {
  if (!progress) return false;
  if (progress.lastGrade === 'good' || progress.lastGrade === 'easy') return true;
  return Boolean(progress.known) && (progress.lapses ?? 0) === 0;
}

function isMiss(progress: ProgressMap[string] | undefined): boolean {
  if (!progress) return false;
  if (progress.lastGrade === 'again' || progress.lastGrade === 'hard') return true;
  return (progress.lapses ?? 0) > 0 && !progress.known;
}

export function computeCategoryPerformance(
  questions: Question[],
  progress: ProgressMap,
): CategoryPerformanceRow[] {
  return categoryIdsOrdered().map((id) => {
    const items = questions.filter((q) => q.category === id);
    let hits = 0;
    let misses = 0;
    const weakQuestionIds: string[] = [];
    for (const q of items) {
      const card = progress[q.id];
      if (!card?.lastReviewedAt && !(card?.lapses)) continue;
      if (isMiss(card)) {
        misses += 1;
        weakQuestionIds.push(q.id);
      } else if (isHit(card)) {
        hits += 1;
      }
    }
    const reviewed = hits + misses;
    return {
      id,
      label: CATEGORY_LABELS[id],
      reviewed,
      hits,
      misses,
      accuracy: reviewed ? Math.round((hits / reviewed) * 100) : 0,
      weakQuestionIds,
    };
  });
}

export function collectWeakQuestionIds(questions: Question[], progress: ProgressMap): string[] {
  const ids: string[] = [];
  for (const q of questions) {
    if (isMiss(progress[q.id])) ids.push(q.id);
  }
  return ids;
}
