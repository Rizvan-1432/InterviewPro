import type { Difficulty, Question } from '../types';

export type DifficultyFilter = 'all' | Difficulty;

export function filterQuestions(
  items: Question[],
  query: string,
  difficulty: DifficultyFilter,
): Question[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (difficulty !== 'all' && item.difficulty !== difficulty) return false;
    if (!q) return true;
    const haystack = [item.title, item.answer, ...item.tags].join('\n').toLowerCase();
    return haystack.includes(q);
  });
}