import type { Question } from '../types';
import type { ExamDifficultyFilter } from '../types/exam';
import type { CardProgress, ProgressMap, StudyModeId } from '../types/progress';
import type { StudyDeckScope } from '../types/studyLaunch';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import { sortQuestionsByLearningPath } from './questionOrder';
import { isDue } from './spacedRepetition';

export function filterQuestionsByScope(questions: Question[], scope: StudyDeckScope): Question[] {
  return questions.filter((q) => {
    if (q.category !== scope.category) return false;
    if (scope.subcategory != null && scope.subcategory !== '' && q.subcategory !== scope.subcategory) {
      return false;
    }
    if (scope.framework && q.framework !== scope.framework) {
      return false;
    }
    return true;
  });
}

/** Колода по выбранной теме: сначала невыученные по пути, иначе повтор всей темы. */
export function buildTopicPracticeDeck(
  questions: Question[],
  progress: ProgressMap,
  scope: StudyDeckScope,
): Question[] {
  const pool = filterQuestionsByScope(questions, scope);
  const unlearned = sortQuestionsByLearningPath(
    pool.filter((q) => !progressOf(progress, q.id)?.known),
  );
  if (unlearned.length > 0) return unlearned;
  return shuffle(pool);
}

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

export function filterByExamDifficulty(
  items: Question[],
  difficulty: ExamDifficultyFilter,
): Question[] {
  if (difficulty === 'middle_plus') {
    return items.filter((q) => q.difficulty === 'middle' || q.difficulty === 'senior');
  }
  if (difficulty === 'senior') {
    return items.filter((q) => q.difficulty === 'senior');
  }
  return items;
}

export function countExamPool(
  questions: Question[],
  progress: ProgressMap,
  difficulty: ExamDifficultyFilter = 'all',
  scope?: StudyDeckScope,
): number {
  const catalog = scope ? filterQuestionsByScope(questions, scope) : questions;
  const unlearned = catalog.filter((q) => !progressOf(progress, q.id)?.known);
  let pool = filterByExamDifficulty(unlearned, difficulty);
  if (pool.length < 3) pool = unlearned;
  return pool.length;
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
  options?: {
    examSize?: number;
    examDifficulty?: ExamDifficultyFilter;
    now?: number;
    scope?: StudyDeckScope;
  },
): Question[] {
  const now = options?.now ?? Date.now();
  const examSize = options?.examSize ?? 10;
  const catalog = options?.scope ? filterQuestionsByScope(questions, options.scope) : questions;

  if (mode === 'unlearned') {
    return sortQuestionsByLearningPath(catalog.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'learned') {
    return sortQuestionsByLearningPath(catalog.filter((q) => Boolean(progressOf(progress, q.id)?.known)));
  }

  if (mode === 'random') {
    return shuffle(catalog.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'due') {
    const due = catalog.filter((q) => isDue(progressOf(progress, q.id), now));
    return shuffle(due);
  }

  if (mode === 'favorites') {
    return sortQuestionsByLearningPath(catalog.filter((q) => progressOf(progress, q.id)?.favorite));
  }

  if (mode === 'weak') {
    const weak = computeWeakTopics(catalog, progress, 3);
    const weakIds = new Set(weak.map((w) => w.id));
    const pool = catalog.filter((q) => weakIds.has(q.category) && !progressOf(progress, q.id)?.known);
    return shuffle(pool.length ? pool : catalog.filter((q) => !progressOf(progress, q.id)?.known));
  }

  if (mode === 'write' || mode === 'oral') {
    const pool = catalog.filter((q) => !progressOf(progress, q.id)?.known);
    const source = pool.length >= Math.min(examSize, 5) ? pool : catalog;
    return shuffle(source).slice(0, Math.min(examSize, source.length));
  }

  if (mode === 'exam') {
    const difficulty = options?.examDifficulty ?? 'all';
    const unlearned = catalog.filter((q) => !progressOf(progress, q.id)?.known);
    let pool = filterByExamDifficulty(unlearned, difficulty);
    if (pool.length < Math.min(examSize, 3)) {
      pool = filterByExamDifficulty(unlearned, 'all');
    }
    const fallback = unlearned.length ? unlearned : catalog;
    const source = pool.length ? pool : fallback;
    return shuffle(source).slice(0, Math.min(examSize, source.length));
  }

  return sortQuestionsByLearningPath(catalog);
}

export function countDue(questions: Question[], progress: ProgressMap, now = Date.now()): number {
  return questions.filter((q) => isDue(progressOf(progress, q.id), now)).length;
}

export function countFavorites(progress: ProgressMap): number {
  return Object.values(progress).filter((p) => p.favorite).length;
}
