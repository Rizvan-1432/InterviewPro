import { useCallback, useEffect, useRef } from 'react';
import { useBackLayer, useBackNavigation } from '../context/BackNavigationContext';
import { subcategoryLabel } from '../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../constants/frameworkSubcategories';
import type { Question } from '../types';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../types';
import { AnswerContent } from './AnswerContent';

type QuestionModalProps = {
  question: Question;
  isKnown: boolean;
  isFavorite?: boolean;
  onClose: () => void;
  onToggleKnown: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  position: { current: number; total: number };
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
};

export function QuestionModal({
  question,
  isKnown,
  isFavorite = false,
  onClose,
  onToggleKnown,
  onToggleFavorite,
  position,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: QuestionModalProps) {
  const { dismissTop } = useBackNavigation();
  const closeRef = useRef<HTMLButtonElement>(null);

  useBackLayer(true, onClose);

  const handleClose = useCallback(() => {
    onClose();
    dismissTop();
  }, [dismissTop, onClose]);

  useEffect(() => {
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft' && hasPrevious) onPrevious();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      html.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [hasNext, hasPrevious, handleClose, onNext, onPrevious]);

  return (
    <div className="modal-root" role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="question-modal-title"
      >
        <header className="modal__head">
          <button
            ref={closeRef}
            type="button"
            className="modal__close"
            onClick={handleClose}
            aria-label="Закрыть"
          >
            ×
          </button>
          <p className="modal__counter" aria-live="polite">
            Вопрос {position.current} из {position.total}
          </p>
          <div className="modal__meta">
            <span className="pill">{CATEGORY_LABELS[question.category]}</span>
            {question.subcategory ? (
              <span className="pill pill--accent">
                {subcategoryLabel(question.category, question.subcategory) ?? question.subcategory}
              </span>
            ) : null}
            {question.framework ? (
              <span className="pill pill--accent">{FRAMEWORK_LABELS[question.framework]}</span>
            ) : null}
            <span className="pill pill--muted">{DIFFICULTY_LABELS[question.difficulty]}</span>
          </div>
          <div id="question-modal-title" className="modal__title">
            <AnswerContent text={question.title} />
          </div>
        </header>

        <div className="modal__body" key={question.id}>
          <AnswerContent text={question.answer} className="modal__answer" />
          {question.tags.length > 0 ? (
            <div className="tags">
              {question.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <footer className="modal__foot modal__foot--nav">
          <div className="modal__nav">
            <button
              type="button"
              className="btn btn--ghost btn--ghost-inset modal__nav-btn"
              disabled={!hasPrevious}
              onClick={onPrevious}
            >
              ← Назад
            </button>
            {onToggleFavorite ? (
              <button
                type="button"
                className={isFavorite ? 'fav fav--on modal__fav' : 'fav modal__fav'}
                aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                onClick={() => onToggleFavorite(question.id)}
              >
                ★
              </button>
            ) : null}
            <button
              type="button"
              className={isKnown ? 'know know--on modal__know' : 'know modal__know'}
              onClick={() => onToggleKnown(question.id)}
            >
              {isKnown ? 'Знаю ✓' : 'Выучено'}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--ghost-inset modal__nav-btn"
              disabled={!hasNext}
              onClick={onNext}
            >
              Далее →
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}