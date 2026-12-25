import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollToTop } from '../../lib/scrollAppToTop';
import type { Question } from '../../types';
import type { ReviewGrade, StudyModeId } from '../../types/progress';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../../types';
import { subcategoryLabel } from '../../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../../constants/frameworkSubcategories';
import { useAnswerTimer } from '../../hooks/useAnswerTimer';
import { formatIntervalHint } from '../../utils/spacedRepetition';
import { AnswerContent } from '../AnswerContent';
import { VoiceDictationButton } from '../VoiceDictationButton';
import { AnswerCheckPanel } from '../AnswerCheckPanel';
import { checkAnswerLocally, isAnswerCheckResult, type AnswerCheckResult } from '../../lib/answerCheck';
import { evaluateAnswerRemote } from '../../lib/authApi';

type StudyCardSessionProps = {
  mode: StudyModeId;
  deck: Question[];
  favorites: Set<string>;
  timerOn: boolean;
  timerSeconds: number;
  writeMode: boolean;
  oralMode?: boolean;
  oralPrepSeconds?: number;
  onRate: (id: string, grade: ReviewGrade) => void;
  onToggleFavorite: (id: string) => void;
  onExit: () => void;
  initialIndex?: number;
  onCardIndexChange?: (index: number) => void;
  onSessionComplete?: () => void;
  sessionTitle?: string;
};

const GRADE_FEEDBACK: Record<
  ReviewGrade,
  { title: string; detail: string; positive: boolean }
> = {
  again: { title: 'Принято: не знаю', detail: 'Карточка вернётся в повтор сразу', positive: false },
  hard: { title: 'Принято: сложно', detail: 'Повтор примерно через 1 день', positive: false },
  good: {
    title: 'Записано: знаю',
    detail: 'Прогресс сохранён · следующий повтор через 2+ дня',
    positive: true,
  },
  easy: {
    title: 'Записано: легко',
    detail: 'Отлично · увеличен интервал повтора',
    positive: true,
  },
};

const MODE_TITLE: Partial<Record<StudyModeId, string>> = {
  unlearned: 'Невыученные',
  learned: 'Выученные',
  random: 'Случайные',
  due: 'Повтор',
  favorites: 'Избранное',
  weak: 'Слабые темы',
  write: 'Свой ответ',
  oral: 'Устное интервью',
  mistakes: 'Сложные вопросы',
};

type CardBodyProps = {
  item: Question;
  writeMode: boolean;
  oralMode: boolean;
  timerOn: boolean;
  timerSeconds: number;
  oralPrepSeconds: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onRate: (grade: ReviewGrade) => void;
  onSkip: () => void;
};

function CardBody({
  item,
  writeMode,
  oralMode,
  timerOn,
  timerSeconds,
  oralPrepSeconds,
  isFavorite,
  onToggleFavorite,
  onRate,
  onSkip,
}: CardBodyProps) {
  const [reveal, setReveal] = useState(false);
  const [draft, setDraft] = useState('');
  const [rating, setRating] = useState<ReviewGrade | null>(null);
  const [check, setCheck] = useState<AnswerCheckResult | null>(null);
  const [checkingAi, setCheckingAi] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const openAnswer = useCallback(() => {
    setReveal(true);
    if (!writeMode) return;
    const local = checkAnswerLocally(draft, item.answer, item.title);
    setCheck(local);
    setCheckingAi(true);
    void evaluateAnswerRemote({ question: item.title, reference: item.answer, draft })
      .then((remote) => {
        if (remote && isAnswerCheckResult(remote)) {
          setCheck({ ...remote, source: 'ai' });
        }
      })
      .finally(() => setCheckingAi(false));
  }, [draft, item.answer, item.title, writeMode]);

  useEffect(() => {
    if (!reveal) return;
    const node = actionsRef.current;
    if (!node) return;
    window.requestAnimationFrame(() => {
      node.scrollIntoView({ block: 'end', inline: 'nearest', behavior: 'auto' });
    });
  }, [check, reveal]);

  const submitGrade = useCallback(
    (grade: ReviewGrade) => {
      if (rating) return;
      setRating(grade);
      window.setTimeout(() => onRate(grade), 750);
    },
    [onRate, rating],
  );

  const prepTimerOn = oralMode ? true : timerOn;
  const prepSeconds = oralMode ? oralPrepSeconds : timerSeconds;

  const timer = useAnswerTimer({
    enabled: prepTimerOn && !reveal,
    seconds: prepSeconds,
    onExpire: openAnswer,
  });

  return (
    <>
      <div className="study-session__bar">
        <span className="study-session__spacer" />
        <span className="study-session__spacer" />
        <button
          type="button"
          className={isFavorite ? 'study-fav study-fav--on' : 'study-fav'}
          aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
          onClick={onToggleFavorite}
        >
          ★
        </button>
      </div>

      {prepTimerOn ? (
        <p className={timer.left <= 10 ? 'study-timer study-timer--low' : 'study-timer'} aria-live="polite">
          {reveal
            ? 'Эталон открыт — оцените себя'
            : oralMode
              ? `Ответ вслух · осталось ${timer.left} с`
              : `Осталось ${timer.left} с`}
        </p>
      ) : null}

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
        <div className="study-card__q">
          <AnswerContent text={item.title} />
        </div>

        {writeMode && !reveal ? (
          <label className="study-write">
            <span className="study-write__label">Ваш ответ (можно диктовать вслух и кратко записать)</span>
            <textarea
              className="study-write__input"
              rows={5}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ключевые тезисы ответа…"
            />
            <VoiceDictationButton
              onTranscript={(text) => setDraft((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text))}
            />
          </label>
        ) : null}

        {reveal ? (
          <div className="study-card__a">
            {writeMode && draft.trim() ? (
              <div className="study-write-compare">
                <p className="study-write-compare__label">Ваш черновик</p>
                <p className="study-write-compare__text">{draft.trim()}</p>
              </div>
            ) : null}
            {writeMode && check ? <AnswerCheckPanel result={check} checking={checkingAi} /> : null}
            {writeMode ? (
              <p className="study-write-compare__hint">
                Проверка подсказывает покрытие эталона, но итоговую самооценку выбираете вы.
              </p>
            ) : null}
            <p className="study-card__a-label">Эталонный ответ</p>
            <AnswerContent text={item.answer} />
            <div className="tags">
              {item.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : oralMode ? (
          <div className="study-oral">
            <p className="study-oral__title">Ответьте вслух, как на собеседовании</p>
            <p className="study-oral__text">
              Эталон скрыт, пока идёт таймер. Запись не ведётся — только практика формулировок и
              самооценка.
            </p>
          </div>
        ) : (
          <p className="study-hint">
            <span className="study-hint__icon" aria-hidden="true">
              ◆
            </span>
            Сформулируйте ответ, затем откройте эталон.
          </p>
        )}
      </article>

      <div ref={actionsRef} className="study-actions study-actions--stack">
        {!reveal ? (
          <button type="button" className="btn btn--primary btn--shine" onClick={openAnswer}>
            {oralMode ? 'Закончить ответ' : writeMode ? 'Сверить с эталоном' : 'Показать ответ'}
          </button>
        ) : rating ? (
          <div
            className={
              GRADE_FEEDBACK[rating].positive
                ? 'study-rate-feedback study-rate-feedback--ok'
                : 'study-rate-feedback'
            }
            role="status"
            aria-live="polite"
          >
            <p className="study-rate-feedback__title">{GRADE_FEEDBACK[rating].title}</p>
            <p className="study-rate-feedback__detail">{GRADE_FEEDBACK[rating].detail}</p>
          </div>
        ) : (
          <>
            <p className="study-rate-hint">Самооценка — от этого зависит следующий повтор</p>
            <div className="study-rate-grid">
              <button
                type="button"
                className="btn btn--ghost btn--ghost-inset study-rate-btn"
                onClick={() => submitGrade('again')}
              >
                Не знаю
                <span className="study-rate-grid__hint">{formatIntervalHint(0)}</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--ghost-inset study-rate-btn"
                onClick={() => submitGrade('hard')}
              >
                Сложно
                <span className="study-rate-grid__hint">+1 день</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--ghost-inset study-rate-btn study-rate-btn--good"
                onClick={() => submitGrade('good')}
              >
                Знаю
                <span className="study-rate-grid__hint">+2+ дня</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--ghost-inset study-rate-btn study-rate-btn--good"
                onClick={() => submitGrade('easy')}
              >
                Легко
                <span className="study-rate-grid__hint">+4+ дня</span>
              </button>
            </div>
            <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={onSkip}>
              Пропустить без оценки
            </button>
          </>
        )}
      </div>
    </>
  );
}

export function StudyCardSession({
  mode,
  deck,
  favorites,
  timerOn,
  timerSeconds,
  writeMode,
  oralMode = false,
  oralPrepSeconds = 120,
  onRate,
  onToggleFavorite,
  onExit,
  initialIndex = 0,
  onCardIndexChange,
  onSessionComplete,
  sessionTitle,
}: StudyCardSessionProps) {
  const [index, setIndex] = useState(() =>
    deck.length ? Math.min(Math.max(0, initialIndex), deck.length - 1) : 0,
  );

  const safeIndex = deck.length ? Math.min(index, deck.length - 1) : 0;
  const item = deck[safeIndex];
  const progressPct = deck.length ? Math.round(((safeIndex + 1) / deck.length) * 100) : 0;

  useScrollToTop([safeIndex]);

  useEffect(() => {
    onCardIndexChange?.(safeIndex);
  }, [onCardIndexChange, safeIndex]);

  function goNext() {
    if (safeIndex >= deck.length - 1) {
      onSessionComplete?.();
      onExit();
      return;
    }
    setIndex((i) => i + 1);
  }

  function handleRate(grade: ReviewGrade) {
    if (!item) return;
    onRate(item.id, grade);
    goNext();
  }

  if (!item) {
    return (
      <div className="empty-panel">
        <p className="empty-panel__title">Колода пуста</p>
        <button type="button" className="btn btn--ghost btn--ghost-inset" onClick={onExit}>
          К режимам
        </button>
      </div>
    );
  }

  return (
    <div className="study-session">
      <div className="study-session__bar">
        <button type="button" className="study-session__back" onClick={onExit}>
          ← Режимы
        </button>
        <p className="study-session__meta">
          {sessionTitle ?? MODE_TITLE[mode] ?? 'Практика'} · {safeIndex + 1}/{deck.length}
        </p>
        <span className="study-session__spacer" />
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

      <CardBody
        key={item.id}
        item={item}
        writeMode={writeMode}
        oralMode={oralMode}
        timerOn={timerOn}
        timerSeconds={timerSeconds}
        oralPrepSeconds={oralPrepSeconds}
        isFavorite={favorites.has(item.id)}
        onToggleFavorite={() => onToggleFavorite(item.id)}
        onRate={handleRate}
        onSkip={goNext}
      />
    </div>
  );
}
