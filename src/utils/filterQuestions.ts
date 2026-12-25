import type { Difficulty, Question } from '../types';

export type DifficultyFilter = 'all' | Difficulty;

export type FilterQuestionsParams = {
  query: string;
  difficulty: DifficultyFilter;
  onlyUnlearned?: boolean;
};

export type FilterQuestionsContext = {
  known?: Set<string>;
  /** Полный текст включает answer; для поиска по всей базе — только title и tags. */
  searchScope?: 'full' | 'title-tags';
};

export function isQuestionFilterActive(params: FilterQuestionsParams): boolean {
  return (
    Boolean(params.query.trim()) ||
    params.difficulty !== 'all' ||
    Boolean(params.onlyUnlearned)
  );
}

export function filterQuestions(
  items: Question[],
  params: FilterQuestionsParams,
  ctx: FilterQuestionsContext = {},
): Question[] {
  const { query, difficulty, onlyUnlearned = false } = params;
  const { known, searchScope = 'full' } = ctx;
  const q = query.trim().toLowerCase();

  return items.filter((item) => {
    if (difficulty !== 'all' && item.difficulty !== difficulty) return false;
    if (onlyUnlearned && known?.has(item.id)) return false;
    if (!q) return true;
    const parts =
      searchScope === 'title-tags'
        ? [item.title, ...item.tags]
        : [item.title, item.answer, ...item.tags];
    const haystack = parts.join('\n').toLowerCase();
    return haystack.includes(q);
  });
}