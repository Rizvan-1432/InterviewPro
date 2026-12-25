import { useCallback, useEffect, useMemo, useState } from 'react';
import { useScrollToTop } from '../../lib/scrollAppToTop';
import type { StudyExamResultSnapshot } from '../../lib/continueLearning';
import type { Question } from '../../types';
import type { ReviewGrade } from '../../types/progress';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../../types';
import { AnswerContent } from '../AnswerContent';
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

type ExamCardProps = {
  item: Question;
  index: number;
  total: number;
  timerOn: boolean;
  timerSeconds: number;
  onExit: () => void;
  onSubmit: (grade: ReviewGrade) => void;
};

function ExamCard({ item, index, total, timerOn, timerSeconds, onExit, onSubmit }: ExamCardProps) {
  const [reveal, setReveal] = useState(false);
  const openAnswer = useCallback(() => setReveal(true), []);
  const progressPct = Math.round(((index + 1) / total) * 100);

  const timer = useAnswerTimer({
    enabled: timerOn && !reveal,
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
        <span className="study-session__spacer" />
      </div>

      <div className="study-progress" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <span className="study-progress__fill" style={{ width: `${Math.max(progressPct, 4)}%` }} />
      </div>

      {timerOn ? (
        <p className={timer.left <= 10 ? 'study-timer study-timer--low' : 'study-timer'}>
          {reveal ? 'Ответ открыт' : `Осталось ${timer.left} с`}
        </p>
      ) : null}

      <article className="study-card study-card--panel">
        <div className="study-card__meta">
          <span className="pill">{CATEGORY_LABELS[item.category]}</span>
          <span className="pill pill--muted">{DIFFICULTY_LABELS[item.difficulty]}</span>
        </div>
        <h2 className="study-card__q">{item.title}</h2>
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
  const finished = results.length >= deck.length && deck.length > 0;
  const item = deck[index];

  useScrollToTop([index, finished]);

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

  function submitGrade(grade: ReviewGrade) {
    if (!item) return;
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
        </p>
        <p className="exam-result__text">
          {score >= 80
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
            <ul className="exam-mistakes__list">
              {mistakes.map((m) => (
                <li key={m.id} className="exam-mistakes__item">
                  <span className="exam-mistakes__grade">
                    {m.grade === 'again' ? 'Не знаю' : 'Сложно'}
                  </span>
                  <span className="exam-mistakes__title">{m.title}</span>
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
      onExit={onExit}
      onSubmit={submitGrade}
    />
  );
}
