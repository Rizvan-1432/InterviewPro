import { CATEGORY_ORDER } from '../constants/categories';
import { DIFFICULTY_RANK, type Question } from '../types';

const categoryRank = new Map(CATEGORY_ORDER.map((id, index) => [id, index]));

function createdAtMs(q: Question): number {
  if (!q.createdAt) return Number.POSITIVE_INFINITY;
  const t = Date.parse(q.createdAt);
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
}

export function compareQuestionsByLearningPath(a: Question, b: Question): number {
  const ca = categoryRank.get(a.category) ?? 999;
  const cb = categoryRank.get(b.category) ?? 999;
  if (ca !== cb) return ca - cb;

  const byDifficulty = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
  if (byDifficulty !== 0) return byDifficulty;

  // Порядок добавления: первый созданный — первый в изучении.
  const byCreated = createdAtMs(a) - createdAtMs(b);
  if (byCreated !== 0) return byCreated;

  return a.id.localeCompare(b.id, 'en');
}

export function sortQuestionsByLearningPath(questions: Question[]): Question[] {
  return [...questions].sort(compareQuestionsByLearningPath);
}
