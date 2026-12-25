import type { Difficulty } from '../types';
import { DIFFICULTY_LABELS } from '../types';
import type { DifficultyFilter } from '../utils/filterQuestions';
import { ruQuestions } from '../utils/ruPlural';

type QuestionFiltersProps = {
  query: string;
  difficulty: DifficultyFilter;
  onlyUnlearned: boolean;
  onQueryChange: (value: string) => void;
  onDifficultyChange: (value: DifficultyFilter) => void;
  onOnlyUnlearnedChange: (value: boolean) => void;
  matchCount: number;
  totalCount: number;
  searchPlaceholder?: string;
  showOnlyUnlearned?: boolean;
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
  onlyUnlearned,
  onQueryChange,
  onDifficultyChange,
  onOnlyUnlearnedChange,
  matchCount,
  totalCount,
  searchPlaceholder = 'Поиск по вопросу, ответу, тегам…',
  showOnlyUnlearned = true,
}: QuestionFiltersProps) {
  return (
    <section className="question-filters" aria-label="Поиск и фильтры">
      <input
        type="search"
        className="question-filters__search field__input field__input--inset"
        placeholder={searchPlaceholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        autoComplete="off"
        enterKeyHint="search"
      />
      <h2 className="sr-only">Фильтры</h2>
      <ul className="question-filters__levels" role="list">
        {LEVELS.map((lvl) => {
          const isAll = lvl.id === 'all';
          const pressed = isAll ? difficulty === 'all' && !onlyUnlearned : difficulty === lvl.id;
          return (
            <li key={lvl.id}>
              <button
                type="button"
                className={
                  pressed
                    ? 'question-filters__chip question-filters__chip--on'
                    : 'question-filters__chip'
                }
                aria-pressed={pressed}
                onClick={() => {
                  onDifficultyChange(lvl.id);
                  if (isAll) onOnlyUnlearnedChange(false);
                }}
              >
                {lvl.label}
              </button>
            </li>
          );
        })}
        {showOnlyUnlearned ? (
          <li>
            <button
              type="button"
              className={
                onlyUnlearned
                  ? 'question-filters__chip question-filters__chip--on'
                  : 'question-filters__chip'
              }
              aria-pressed={onlyUnlearned}
              onClick={() => onOnlyUnlearnedChange(!onlyUnlearned)}
            >
              Не выученные
            </button>
          </li>
        ) : null}
      </ul>
      <p className="question-filters__meta" role="status">
        {matchCount === totalCount
          ? ruQuestions(totalCount)
          : `Показано ${matchCount} из ${totalCount}`}
      </p>
    </section>
  );
}