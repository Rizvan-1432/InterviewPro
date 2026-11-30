import type { Difficulty } from '../types';
import { DIFFICULTY_LABELS } from '../types';
import type { DifficultyFilter } from '../utils/filterQuestions';

type QuestionFiltersProps = {
  query: string;
  difficulty: DifficultyFilter;
  onQueryChange: (value: string) => void;
  onDifficultyChange: (value: DifficultyFilter) => void;
  matchCount: number;
  totalCount: number;
};

const LEVELS: { id: DifficultyFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  ...(['junior', 'middle', 'senior'] as const satisfies readonly Difficulty[]).map((d) => ({
    id: d as DifficultyFilter,
    label: DIFFICULTY_LABELS[d],
  })),
];

export function QuestionFilters({
  query,
  difficulty,
  onQueryChange,
  onDifficultyChange,
  matchCount,
  totalCount,
}: QuestionFiltersProps) {
  return (
    <section className="question-filters" aria-label="Поиск и фильтр по сложности">
      <input
        type="search"
        className="question-filters__search field__input field__input--inset"
        placeholder="Поиск по вопросу, ответу, тегам…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        autoComplete="off"
        enterKeyHint="search"
      />
      <h2 className="sr-only">Уровень сложности</h2>
      <ul className="question-filters__levels" role="list">
        {LEVELS.map((lvl) => (
          <li key={lvl.id}>
            <button
              type="button"
              className={
                difficulty === lvl.id
                  ? 'question-filters__chip question-filters__chip--on'
                  : 'question-filters__chip'
              }
              aria-pressed={difficulty === lvl.id}
              onClick={() => onDifficultyChange(lvl.id)}
            >
              {lvl.label}
            </button>
          </li>
        ))}
      </ul>
      <p className="question-filters__meta" role="status">
        {matchCount === totalCount
          ? `${totalCount} вопросов`
          : `Показано ${matchCount} из ${totalCount}`}
      </p>
    </section>
  );
}