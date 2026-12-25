import { useMemo, useState } from 'react';
import { subcategoryLabel } from '../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../constants/frameworkSubcategories';
import type { Question } from '../types';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../types';
import { filterQuestions, type DifficultyFilter } from '../utils/filterQuestions';
import { QuestionFilters } from './QuestionFilters';
import { QuestionModal } from './QuestionModal';

type QuestionListProps = {
  items: Question[];
  known: Set<string>;
  onToggleKnown: (id: string) => void;
  favorites?: Set<string>;
  onToggleFavorite?: (id: string) => void;
  emptyMessage?: string;
  /** Список уже отфильтрован снаружи (глобальный поиск в категориях). */
  showFilters?: boolean;
  searchScope?: 'full' | 'title-tags';
};

export function QuestionList({
  items,
  known,
  onToggleKnown,
  favorites,
  onToggleFavorite,
  emptyMessage = 'Пока пусто.',
  showFilters = true,
  searchScope = 'full',
}: QuestionListProps) {
  const [modalQuestionId, setModalQuestionId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);

  const filterParams = useMemo(
    () => ({ query, difficulty, onlyUnlearned }),
    [difficulty, onlyUnlearned, query],
  );

  const filtered = useMemo(() => {
    if (!showFilters) return items;
    return filterQuestions(items, filterParams, { known, searchScope });
  }, [filterParams, items, known, searchScope, showFilters]);

  const modalQuestion = useMemo(() => {
    if (!modalQuestionId) return null;
    return filtered.find((q) => q.id === modalQuestionId) ?? null;
  }, [filtered, modalQuestionId]);

  const modalIndex = modalQuestion
    ? filtered.findIndex((q) => q.id === modalQuestion.id)
    : -1;

  const goPrev = () => {
    if (modalIndex > 0) setModalQuestionId(filtered[modalIndex - 1].id);
  };

  const goNext = () => {
    if (modalIndex >= 0 && modalIndex < filtered.length - 1) {
      setModalQuestionId(filtered[modalIndex + 1].id);
    }
  };

  if (items.length === 0) {
    return (
      <div className="empty-panel">
        <p className="empty-panel__text">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {showFilters ? (
        <QuestionFilters
          query={query}
          difficulty={difficulty}
          onlyUnlearned={onlyUnlearned}
          onQueryChange={setQuery}
          onDifficultyChange={setDifficulty}
          onOnlyUnlearnedChange={setOnlyUnlearned}
          matchCount={filtered.length}
          totalCount={items.length}
        />
      ) : null}

      {filtered.length === 0 ? (
        <div className="empty-panel">
          <p className="empty-panel__text">Ничего не найдено. Сбросьте фильтры или измените запрос.</p>
        </div>
      ) : (
        <main className="list list--cards">
          {filtered.map((item) => {
            const isKnown = known.has(item.id);
            return (
              <article key={item.id} className={isKnown ? 'card card--rich card--known' : 'card card--rich'}>
                <button
                  type="button"
                  className="card__head"
                  aria-haspopup="dialog"
                  onClick={() => setModalQuestionId(item.id)}
                >
                  <span className="card__meta">
                    <span className="pill">{CATEGORY_LABELS[item.category]}</span>
                    {item.subcategory ? (
                      <span className="pill pill--accent">
                        {subcategoryLabel(item.category, item.subcategory) ?? item.subcategory}
                      </span>
                    ) : null}
                    {item.framework ? (
                      <span className="pill pill--accent">{FRAMEWORK_LABELS[item.framework]}</span>
                    ) : null}
                    <span className="pill pill--muted">{DIFFICULTY_LABELS[item.difficulty]}</span>
                  </span>
                  <span className="card__title">{item.title}</span>
                  <span className="card__chevron" aria-hidden>
                    ›
                  </span>
                </button>

                <footer className="card__foot">
                  {onToggleFavorite && favorites ? (
                    <button
                      type="button"
                      className={favorites.has(item.id) ? 'fav fav--on' : 'fav'}
                      aria-label={favorites.has(item.id) ? 'Убрать из избранного' : 'В избранное'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                    >
                      ★
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={isKnown ? 'know know--on' : 'know'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleKnown(item.id);
                    }}
                  >
                    {isKnown ? 'Знаю ✓' : 'Отметить как выученное'}
                  </button>
                </footer>
              </article>
            );
          })}
        </main>
      )}

      {modalQuestion && modalIndex >= 0 ? (
        <QuestionModal
          question={modalQuestion}
          isKnown={known.has(modalQuestion.id)}
          isFavorite={favorites?.has(modalQuestion.id) ?? false}
          onClose={() => setModalQuestionId(null)}
          onToggleKnown={onToggleKnown}
          onToggleFavorite={onToggleFavorite}
          position={{ current: modalIndex + 1, total: filtered.length }}
          onPrevious={goPrev}
          onNext={goNext}
          hasPrevious={modalIndex > 0}
          hasNext={modalIndex < filtered.length - 1}
        />
      ) : null}
    </>
  );
}