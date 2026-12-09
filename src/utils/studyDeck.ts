import type { Question } from '../types';
import type { CardProgress, ProgressMap, StudyModeId } from '../types/progress';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import { sortQuestionsByLearningPath } from './questionOrder';
import { isDue } from './spacedRepetition';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function progressOf(map: ProgressMap, id: string): CardProgress | undefined {
  return map[id];
}

export type WeakTopic = {
  id: Exclude<CategoryId, 'all'>;
  label: string;
  done: number;
  total: number;
  left: number;
  percent: number;
  lapses: number;
};

/** Категории с наименьшим % выученного (и запас по lapses). */
export function computeWeakTopics(questions: Question[], progress: ProgressMap, limit = 3): WeakTopic[] {
  const byCat = new Map<Exclude<CategoryId, 'all'>, WeakTopic>();

  for (const q of questions) {
    const cur = byCat.get(q.category) ?? {
      id: q.category,
      label: CATEGORY_LABELS[q.category],
      done: 0,
      total: 0,
      left: 0,
      percent: 0,
      lapses: 0,
    };
    cur.total += 1;
    const p = progressOf(progress, q.id);
    if (p?.known) cur.done += 1;
    else cur.left += 1;
    cur.lapses += p?.lapses ?? 0;
    byCat.set(q.category, cur);
  }

  return [...byCat.values()]
    .filter((c) => c.total > 0 && c.left > 0)
    .map((c) => ({
      ...c,
      percent: Math.round((c.done / c.total) * 100),
    }))
    .sort((a, b) => {
      if (a.percent !== b.percent) return a.percent - b.percent;
      if (b.lapses !== a.lapses) return b.lapses - a.lapses;
      return b.left - a.left;
    })
    .slice(0, limit);
}

export function buildStudyDeck(
  questions: Question[],
  progress: ProgressMap,
  mode: StudyModeId,
  options?: { examSize?: number; now?: number },
): Question[] {
  const now = options?.now ?? Date.now();
  const examSize = options?.examSize ?? 10;

  if (mode === 'unlearned') {
    return sortQuestionsByLearningPath(questions.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'learned') {
    return sortQuestionsByLearningPath(questions.filter((q) => Boolean(progressOf(progress, q.id)?.known)));
  }

  if (mode === 'random') {
    return shuffle(questions.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'due') {
    const due = questions.filter((q) => isDue(progressOf(progress, q.id), now));
    return shuffle(due);
  }

  if (mode === 'favorites') {
    return sortQuestionsByLearningPath(questions.filter((q) => progressOf(progress, q.id)?.favorite));
  }

  if (mode === 'weak') {
    const weak = computeWeakTopics(questions, progress, 3);
    const weakIds = new Set(weak.map((w) => w.id));
    const pool = questions.filter((q) => weakIds.has(q.category) && !progressOf(progress, q.id)?.known);
    return shuffle(pool.length ? pool : questions.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'write' || mode === 'exam') {
    const pool = questions.filter((q) => !progressOf(progress, q.id)?.known);
    const source = pool.length >= Math.min(examSize, 5) ? pool : questions;
    return shuffle(source).slice(0, Math.min(examSize, source.length));
  }

  return sortQuestionsByLearningPath(questions);
}

export function countDue(questions: Question[], progress: ProgressMap, now = Date.now()): number {
  return questions.filter((q) => isDue(progressOf(progress, q.id), now)).length;
}

export function countFavorites(progress: ProgressMap): number {
  return Object.values(progress).filter((p) => p.favorite).length;
}
