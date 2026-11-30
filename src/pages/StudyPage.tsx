import { useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import { sortQuestionsByLearningPath } from '../utils/questionOrder';
import { subcategoryLabel } from '../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../constants/frameworkSubcategories';
import { AnswerContent } from '../components/AnswerContent';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../types';

type StudyPageProps = {
  known: Set<string>;
  onToggleKnown: (id: string) => void;
};

export function StudyPage({ known, onToggleKnown }: StudyPageProps) {
  const questions = useQuestions();
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(false);

  const deck = useMemo(
    () => sortQuestionsByLearningPath(questions.filter((q) => !known.has(q.id))),
    [known, questions],
  );

  const safeIndex = deck.length ? index % deck.length : 0;
  const item = deck[safeIndex];
  const deckProgress = deck.length ? Math.round(((safeIndex + 1) / deck.length) * 100) : 0;

  function next() {
    setReveal(false);
    if (deck.length === 0) return;
    setIndex((i) => (i + 1) % deck.length);
  }

  if (deck.length === 0) {
    return (
      <Screen tone="subtle">
        <PageHeader eyebrow="Практика" title="Всё выучено" />
        <div className="empty-panel">
          <p className="empty-panel__title">Отличная работа</p>
          <p className="empty-panel__text">
            Все вопросы отмечены. Сбрось прогресс в профиле или добавь новые в{' '}
            <code>src/data/questions.ts</code>.
          </p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        eyebrow="Режим учёбы"
        title={`Карточка ${safeIndex + 1} из ${deck.length}`}
        lede="Колода идёт от простых тем к сложным: внутри категории — от Junior к Senior."
      />

      <div className="study-progress" role="progressbar" aria-valuenow={deckProgress} aria-valuemin={0} aria-valuemax={100}>
        <span className="study-progress__fill" style={{ width: `${Math.max(deckProgress, 4)}%` }} />
      </div>

      <article className="study-card study-card--panel">
        <div className="study-card__meta">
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
        </div>
        <h2 className="study-card__q">{item.title}</h2>

        {reveal ? (
          <div className="study-card__a">
            <AnswerContent text={item.answer} />
            <div className="tags">
              {item.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="study-hint">
            <span className="study-hint__icon" aria-hidden="true">
              ◆
            </span>
            Нажми «Показать ответ», когда будешь готов свериться.
          </p>
        )}
      </article>

      <div className="study-actions study-actions--row">
        {!reveal ? (
          <button type="button" className="btn btn--primary btn--shine" onClick={() => setReveal(true)}>
            Показать ответ
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--primary btn--shine"
              onClick={() => {
                onToggleKnown(item.id);
                next();
              }}
            >
              Знаю — дальше
            </button>
            <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={next}>
              Повторить позже
            </button>
          </>
        )}
      </div>
    </Screen>
  );
}