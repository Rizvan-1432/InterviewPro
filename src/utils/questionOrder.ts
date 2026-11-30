import { CATEGORY_ORDER } from '../constants/categories';
import { DIFFICULTY_RANK, type Question } from '../types';

const categoryRank = new Map(CATEGORY_ORDER.map((id, index) => [id, index]));

export function compareQuestionsByLearningPath(a: Question, b: Question): number {
  const ca = categoryRank.get(a.category) ?? 999;
  const cb = categoryRank.get(b.category) ?? 999;
  if (ca !== cb) return ca - cb;

  const byDifficulty = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
  if (byDifficulty !== 0) return byDifficulty;

  return a.title.localeCompare(b.title, 'ru');
}

export function sortQuestionsByLearningPath(questions: Question[]): Question[] {
  return [...questions].sort(compareQuestionsByLearningPath);
}