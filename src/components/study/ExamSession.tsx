import { useCallback, useEffect, useMemo, useState } from 'react';
import { useScrollToTop } from '../../lib/scrollAppToTop';
import type { StudyExamResultSnapshot } from '../../lib/continueLearning';
import type { Question } from '../../types';
import type { ReviewGrade } from '../../types/progress';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../../types';
import { AnswerContent } from '../AnswerContent';
import { QuestionModal } from '../QuestionModal';
import { useAnswerTimer } from '../../hooks/useAnswerTimer';

type ExamResult = {
  id: string;
  title: string;
  grade: ReviewGrade;
  correct: boolean;
};

type ExamSessionProps = {
  deck: Question[];
  timerOn: boolean;
  timerSeconds: number;
  wholeExamTimerOn: boolean;
  wholeExamMinutes: number;
  known: Set<string>;
  favorites?: Set<string>;
  onToggleKnown?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onRate: (id: string, grade: ReviewGrade) => void;
  onExit: () => void;
  initialIndex?: number;
  initialResults?: StudyExamResultSnapshot[];
  onCardIndexChange?: (index: number, results: StudyExamResultSnapshot[]) => void;
  onSessionComplete?: () => void;
};

function isPass(grade: ReviewGrade): boolean {
  return grade === 'good' || grade === 'easy';
}

function formatWholeTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

type ExamCardProps = {
  item: Question;
  index: number;
  total: number;
  timerOn: boolean;
  timerSeconds: number;
  wholeExamSecondsLeft: number | null;
  onExit: () => void;
  onSubmit: (grade: ReviewGrade) => void;
};

function ExamCard({
  item,
  index,
  total,
  timerOn,
  timerSeconds,
  wholeExamSecondsLeft,
  onExit,
  onSubmit,
}: ExamCardProps) {
  const [reveal, setReveal] = useState(false);
  const openAnswer = useCallback(() => setReveal(true), []);
  const progressPct = Math.round(((index + 1) / total) * 100);

  const timer = useAnswerTimer({
    enabled: timerOn && !reveal && wholeExamSecondsLeft == null,
    seconds: timerSeconds,
    onExpire: openAnswer,
  });

  return (
    <div className="study-session">
      <div className="study-session__bar">
        <button type="button" className="study-session__back" onClick={onExit}>
          ← Выйти
        </button>
        <p className="study-session__meta">
          Экзамен · {index + 1}/{total}
        </p>
        {wholeExamSecondsLeft != null ? (
          <span
            className={
              wholeExamSecondsLeft <= 60 ? 'exam-whistle exam-whistle--low' : 'exam-whistle'
            }
          >
            {formatWholeTimer(wholeExamSecondsLeft)}
          </span>
        ) : (
          <span className="study-session__spacer" />
        )}
      </div>

      <div
        className="study-progress"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span className="study-progress__fill" style={{ width: `${Math.max(progressPct, 4)}%` }} />
      </div>

      {timerOn && wholeExamSecondsLeft == null ? (
        <>
          <p className={timer.left <= 10 ? 'study-timer study-timer--low' : 'study-timer'}>
            {reveal ? 'Ответ открыт' : `На карточку: ${timer.left} с`}
          </p>
          {!reveal ? (
            <div
              className={timer.left <= 10 ? 'exam-countdown exam-countdown--low' : 'exam-countdown'}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={timerSeconds}
              aria-valuenow={timer.left}
              aria-label="Оставшееся время на вопрос"
            >
              <span
                className="exam-countdown__fill"
                style={{ width: `${Math.max(0, Math.round((timer.left / Math.max(timerSeconds, 1)) * 100))}%` }}
              />
            </div>
          ) : null}
          {timer.expired && reveal ? (
            <p className="exam-timeup" role="status">
              Время вышло — откройте эталон и оцените ответ.
            </p>
          ) : null}
        </>
      ) : null}

      <article className="study-card study-card--panel">
        <div className="study-card__meta">
          <span className="pill">{CATEGORY_LABELS[item.category]}</span>
          <span className="pill pill--muted">{DIFFICULTY_LABELS[item.difficulty]}</span>
        </div>
        <div className="study-card__q">
          <AnswerContent text={item.title} />
        </div>
        {reveal ? (
          <div className="study-card__a">
            <AnswerContent text={item.answer} />
          </div>
        ) : (
          <p className="study-hint">Ответьте устно или мысленно, затем откройте эталон.</p>
        )}
      </article>

      <div className="study-actions study-actions--stack">
        {!reveal ? (
          <button type="button" className="btn btn--primary btn--shine" onClick={openAnswer}>
            Показать ответ
          </button>
        ) : (
          <div className="study-rate-grid">
            <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => onSubmit('again')}>
              Неверно
            </button>
            <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={() => onSubmit('hard')}>
              Частично
            </button>
            <button type="button" className="btn btn--primary btn--shine" onClick={() => onSubmit('good')}>
              Верно
            </button>
            <button type="button" className="btn btn--primary btn--shine" onClick={() => onSubmit('easy')}>
              Легко
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function ExamSession({
  deck,
  timerOn,
  timerSeconds,
  wholeExamTimerOn,
  wholeExamMinutes,
  known,
  favorites,
  onToggleKnown,
  onToggleFavorite,
  onRate,
  onExit,
  initialIndex = 0,
  initialResults = [],
  onCardIndexChange,
  onSessionComplete,
}: ExamSessionProps) {
  const [index, setIndex] = useState(() =>
    deck.length ? Math.min(Math.max(0, initialIndex), deck.length - 1) : 0,
  );
  const [results, setResults] = useState<ExamResult[]>(() => [...initialResults]);
  const [timeUp, setTimeUp] = useState(false);
  const [wholeLeft, setWholeLeft] = useState(() =>
    wholeExamTimerOn ? Math.max(1, wholeExamMinutes) * 60 : -1,
  );
  const [reviewId, setReviewId] = useState<string | null>(null);

  const deckById = useMemo(() => new Map(deck.map((q) => [q.id, q])), [deck]);

  const finished =
    timeUp || (results.length >= deck.length && deck.length > 0);
  const item = deck[index];

  useScrollToTop([index, finished]);

  useEffect(() => {
    if (!wholeExamTimerOn || finished || wholeLeft <= 0) return undefined;
    const id = window.setTimeout(() => {
      setWholeLeft((v) => {
        if (v <= 1) {
          setTimeUp(true);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [finished, wholeExamTimerOn, wholeLeft]);

  useEffect(() => {
    if (finished) return;
    onCardIndexChange?.(index, results);
  }, [finished, index, onCardIndexChange, results]);

  useEffect(() => {
    if (finished) onSessionComplete?.();
  }, [finished, onSessionComplete]);

  const score = useMemo(() => {
    if (!results.length) return 0;
    const ok = results.filter((r) => r.correct).length;
    return Math.round((ok / results.length) * 100);
  }, [results]);

  const mistakeQuestions = useMemo(() => {
    return results
      .filter((r) => !r.correct)
      .map((r) => deckById.get(r.id))
      .filter((q): q is Question => Boolean(q));
  }, [deckById, results]);

  const reviewQuestion = reviewId ? deckById.get(reviewId) ?? null : null;
  const reviewIndex = reviewQuestion
    ? mistakeQuestions.findIndex((q) => q.id === reviewQuestion.id)
    : -1;

  function submitGrade(grade: ReviewGrade) {
    if (!item || timeUp) return;
    onRate(item.id, grade);
    setResults((prev) => [
      ...prev,
      {
        id: item.id,
        title: item.title,
        grade,
        correct: isPass(grade),
      },
    ]);
    setIndex((i) => i + 1);
  }

  if (deck.length === 0) {
    return (
      <div className="empty-panel">
        <p className="empty-panel__title">Недостаточно вопросов</p>
        <p className="empty-panel__text">Ослабьте фильтр сложности или добавьте вопросы в каталог.</p>
        <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={onExit}>
          Назад
        </button>
      </div>
    );
  }

  if (finished) {
    const mistakes = results.filter((r) => !r.correct);
  return (
      <div className="exam-result">
        <p className="exam-result__score">{score}%</p>
        <p className="exam-result__title">
          Верно {results.filter((r) => r.correct).length} из {results.length}
          {timeUp && results.length < deck.length
            ? ` · время вышло (всего ${deck.length})`
            : ''}
        </p>
        <p className="exam-result__text">
          {timeUp
            ? 'Экзамен завершён по таймеру. Разберите ошибки и откройте карточки в каталоге.'
            : score >= 80
              ? 'Сильный результат. Разберите ошибки и закрепите слабые места.'
              : score >= 50
                ? 'Средний результат. Повторите промахи в режиме «Слабые темы».'
                : 'Нужно подтянуть базу. Начните с невыученных и повтора по интервалам.'}
        </p>

        {mistakes.length > 0 ? (
          <section className="exam-mistakes" aria-labelledby="exam-mistakes-title">
            <h3 id="exam-mistakes-title" className="section-title">
              Разбор ошибок
            </h3>
            <p className="exam-mistakes__hint">Нажмите на вопрос — откроется карточка с ответом.</p>
            <ul className="exam-mistakes__list">
              {mistakes.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className="exam-mistakes__item"
                    onClick={() => setReviewId(m.id)}
                  >
                    <span className="exam-mistakes__grade">
                      {m.grade === 'again' ? 'Неверно' : 'Частично'}
                    </span>
                    <span className="exam-mistakes__title">{m.title}</span>
                    <span className="exam-mistakes__chevron" aria-hidden="true">
                      ›
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="exam-result__perfect">Ошибок нет — отличная сессия.</p>
        )}

        <div className="study-actions study-actions--row">
          <button type="button" className="btn btn--primary btn--shine" onClick={onExit}>
            К режимам
          </button>
        </div>

        {reviewQuestion && reviewIndex >= 0 ? (
          <QuestionModal
            question={reviewQuestion}
            isKnown={known.has(reviewQuestion.id)}
            isFavorite={favorites?.has(reviewQuestion.id) ?? false}
            onClose={() => setReviewId(null)}
            onToggleKnown={onToggleKnown ?? (() => {})}
            onToggleFavorite={onToggleFavorite}
            position={{ current: reviewIndex + 1, total: mistakeQuestions.length }}
            onPrevious={() => {
              if (reviewIndex > 0) setReviewId(mistakeQuestions[reviewIndex - 1].id);
            }}
            onNext={() => {
              if (reviewIndex < mistakeQuestions.length - 1) {
                setReviewId(mistakeQuestions[reviewIndex + 1].id);
              }
            }}
            hasPrevious={reviewIndex > 0}
            hasNext={reviewIndex < mistakeQuestions.length - 1}
          />
        ) : null}
      </div>
    );
  }

  return (
    <ExamCard
      key={item.id}
      item={item}
      index={index}
      total={deck.length}
      timerOn={timerOn}
      timerSeconds={timerSeconds}
      wholeExamSecondsLeft={wholeExamTimerOn ? wholeLeft : null}
      onExit={onExit}
      onSubmit={submitGrade}
    />
  );
}