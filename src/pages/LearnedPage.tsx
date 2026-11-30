import { useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import { QuestionList } from '../components/QuestionList';

type LearnedPageProps = {
  known: Set<string>;
  onToggleKnown: (id: string) => void;
};

export function LearnedPage({ known, onToggleKnown }: LearnedPageProps) {
  const questions = useQuestions();
  const items = useMemo(
    () => questions.filter((q) => known.has(q.id)),
    [known, questions],
  );

  const percent = questions.length ? Math.round((items.length / questions.length) * 100) : 0;

  return (
    <Screen tone="subtle">
      <PageHeader
        eyebrow="Память"
        title="Выученные"
        lede="Вопросы, которые ты уже отметил. Сними отметку, если хочешь вернуть в практику."
      />

      <div className="stat-strip stat-strip--accent" role="status">
        <span className="stat-strip__item">
          <strong>{items.length}</strong> в списке
        </span>
        <span className="stat-strip__dot" aria-hidden="true" />
        <span className="stat-strip__item">{percent}% всей базы</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-panel">
          <p className="empty-panel__title">Пока пусто</p>
          <p className="empty-panel__text">
            Отмечай «Знаю» на вкладке «Практика» или в категориях — они появятся здесь.
          </p>
        </div>
      ) : (
        <QuestionList
          key="learned"
          items={items}
          known={known}
          onToggleKnown={onToggleKnown}
          emptyMessage="Пока ничего не отмечено."
        />
      )}
    </Screen>
  );
}