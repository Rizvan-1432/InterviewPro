import { useMemo, useState } from 'react';
import { useScrollToTop } from '../lib/scrollAppToTop';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import { QuestionList } from '../components/QuestionList';

type LearnedPageProps = {
  known: Set<string>;
  favorites: Set<string>;
  onToggleKnown: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

type LearnedTab = 'known' | 'favorites';

export function LearnedPage({
  known,
  favorites,
  onToggleKnown,
  onToggleFavorite,
}: LearnedPageProps) {
  const questions = useQuestions();
  const [tab, setTab] = useState<LearnedTab>('known');

  useScrollToTop([tab]);

  const knownItems = useMemo(
    () => questions.filter((q) => known.has(q.id)),
    [known, questions],
  );
  const favoriteItems = useMemo(
    () => questions.filter((q) => favorites.has(q.id)),
    [favorites, questions],
  );

  const items = tab === 'known' ? knownItems : favoriteItems;
  const percent = questions.length ? Math.round((knownItems.length / questions.length) * 100) : 0;

  return (
    <Screen tone="subtle">
      <PageHeader
        eyebrow="Память"
        title={tab === 'known' ? 'Выученные' : 'Избранное'}
        lede={
          tab === 'known'
            ? 'Вопросы, которые отмечены как выученные. Снимите отметку, чтобы вернуть в практику.'
            : 'Отдельный список для важных вопросов — не зависит от «выучено».'
        }
      />

      <div className="segmented" role="tablist" aria-label="Списки прогресса">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'known'}
          className={tab === 'known' ? 'segmented__btn segmented__btn--on' : 'segmented__btn'}
          onClick={() => setTab('known')}
        >
          Выучено ({knownItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'favorites'}
          className={tab === 'favorites' ? 'segmented__btn segmented__btn--on' : 'segmented__btn'}
          onClick={() => setTab('favorites')}
        >
          Избранное ({favoriteItems.length})
        </button>
      </div>

      {tab === 'known' ? (
        <div className="stat-strip stat-strip--accent" role="status">
          <span className="stat-strip__item">
            <strong>{knownItems.length}</strong> в списке
          </span>
          <span className="stat-strip__dot" aria-hidden="true" />
          <span className="stat-strip__item">{percent}% всей базы</span>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="empty-panel">
          <p className="empty-panel__title">Пока пусто</p>
          <p className="empty-panel__text">
            {tab === 'known'
              ? 'Отмечайте «Знаю» в практике или категориях — они появятся здесь.'
              : 'Нажмите ★ на карточке вопроса, чтобы сохранить в избранное.'}
          </p>
        </div>
      ) : (
        <QuestionList
          key={tab}
          items={items}
          known={known}
          favorites={favorites}
          onToggleKnown={onToggleKnown}
          onToggleFavorite={onToggleFavorite}
          emptyMessage="Пока ничего не отмечено."
        />
      )}
    </Screen>
  );
}
