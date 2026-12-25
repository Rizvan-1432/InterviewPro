import {
  EXAM_SIZE_OPTIONS,
  EXAM_WHOLE_MINUTES_OPTIONS,
  type ExamDifficultyFilter,
  type ExamSizeOption,
} from '../../types/exam';
import type { StudyModeId } from '../../types/progress';
import type { WeakTopic } from '../../utils/studyDeck';
import { ruCount, ruQuestions } from '../../utils/ruPlural';

export type ModeCounts = {
  unlearned: number;
  learned: number;
  due: number;
  favorites: number;
  weak: number;
  mistakes: number;
  total: number;
};

type StudyModeHubProps = {
  counts: ModeCounts;
  weakTopics: WeakTopic[];
  timerOn: boolean;
  timerSeconds: number;
  writeSize: number;
  examSize: ExamSizeOption;
  examDifficulty: ExamDifficultyFilter;
  examWholeTimerOn: boolean;
  examWholeMinutes: number;
  examQuestionSeconds: number;
  examPool: number;
  oralPrepSeconds: number;
  onOralPrepSecondsChange: (value: number) => void;
  onTimerOnChange: (value: boolean) => void;
  onTimerSecondsChange: (value: number) => void;
  onWriteSizeChange: (value: number) => void;
  onExamSizeChange: (value: ExamSizeOption) => void;
  onExamDifficultyChange: (value: ExamDifficultyFilter) => void;
  onExamWholeTimerOnChange: (value: boolean) => void;
  onExamWholeMinutesChange: (value: number) => void;
  onExamQuestionSecondsChange: (value: number) => void;
  onStart: (mode: StudyModeId) => void;
};

const MODES: {
  id: StudyModeId;
  title: string;
  text: string;
  countKey?: keyof ModeCounts;
}[] = [
  {
    id: 'unlearned',
    title: 'Только невыученные',
    text: 'Колода по пути обучения: от простого к сложному.',
    countKey: 'unlearned',
  },
  {
    id: 'learned',
    title: 'Только выученные',
    text: 'Повтор уже отмеченных «Знаю» — закрепить материал.',
    countKey: 'learned',
  },
  {
    id: 'random',
    title: 'Случайные карточки',
    text: 'Перемешанные невыученные вопросы.',
    countKey: 'unlearned',
  },
  {
    id: 'due',
    title: 'Повтор по интервалам',
    text: 'Карточки, которым пора вернуться в память.',
    countKey: 'due',
  },
  {
    id: 'favorites',
    title: 'Избранное',
    text: 'Только отмеченные звёздочкой.',
    countKey: 'favorites',
  },
  {
    id: 'weak',
    title: 'Слабые темы',
    text: 'Категории с самым низким прогрессом.',
    countKey: 'weak',
  },
  {
    id: 'mistakes',
    title: 'Повторить сложные вопросы',
    text: 'Карточки, где были промахи или оценка «сложно».',
    countKey: 'mistakes',
  },
  {
    id: 'write',
    title: 'Напиши / ответь вслух',
    text: 'Сначала свой ответ, потом сверка и самооценка.',
  },
  {
    id: 'oral',
    title: 'Устное интервью',
    text: 'Таймер на ответ вслух без подсказок — как на собеседовании.',
  },
  {
    id: 'exam',
    title: 'Мини-экзамен',
    text: 'Проверка только по выученным вопросам — как контроль перед собесом.',
  },
];

export function StudyModeHub({
  counts,
  weakTopics,
  timerOn,
  timerSeconds,
  writeSize,
  examSize,
  examDifficulty,
  examWholeTimerOn,
  examWholeMinutes,
  examQuestionSeconds,
  examPool,
  oralPrepSeconds,
  onOralPrepSecondsChange,
  onTimerOnChange,
  onTimerSecondsChange,
  onWriteSizeChange,
  onExamSizeChange,
  onExamDifficultyChange,
  onExamWholeTimerOnChange,
  onExamWholeMinutesChange,
  onExamQuestionSecondsChange,
  onStart,
}: StudyModeHubProps) {
  return (
    <div className="study-hub">
      <section className="study-hub__options" aria-label="Настройки сессии">
        <label className="study-hub__check">
          <input
            type="checkbox"
            checked={timerOn}
            onChange={(e) => onTimerOnChange(e.target.checked)}
          />
          <span>Таймер ответа</span>
        </label>
        {timerOn ? (
          <label className="study-hub__field">
            Секунд
            <select
              value={timerSeconds}
              onChange={(e) => onTimerSecondsChange(Number(e.target.value))}
            >
              <option value={30}>30</option>
              <option value={60}>60</option>
              <option value={90}>90</option>
              <option value={120}>120</option>
            </select>
          </label>
        ) : null}
        <label className="study-hub__field">
          Write / устное, вопросов
          <select value={writeSize} onChange={(e) => onWriteSizeChange(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </label>
        <label className="study-hub__field">
          Время на устный ответ
          <select
            value={oralPrepSeconds}
            onChange={(e) => onOralPrepSecondsChange(Number(e.target.value))}
          >
            <option value={90}>1,5 мин</option>
            <option value={120}>2 мин</option>
            <option value={180}>3 мин</option>
            <option value={240}>4 мин</option>
          </select>
        </label>
      </section>

      <section className="study-hub__exam" aria-label="Настройки экзамена">
        <h3 className="study-hub__exam-title">Мини-экзамен</h3>
        <p className="study-hub__exam-meta">
          Выучено в пуле: <strong>{ruQuestions(examPool)}</strong>
          {examPool > 0 ? ` · в сессии до ${Math.min(examSize, examPool)}` : ''}
          {examPool === 0
            ? examDifficulty === 'senior'
              ? ' — нет выученных вопросов уровня Senior. Отметьте такие вопросы как выученные или выберите другой уровень.'
              : examDifficulty === 'middle_plus'
                ? ' — нет выученных вопросов уровня Middle или Senior. Отметьте такие вопросы как выученные или выберите другой уровень.'
                : ' — сначала отметьте вопросы как выученные в категориях или практике.'
            : ''}
        </p>
        <div className="study-hub__exam-grid">
          <label className="study-hub__field">
            Вопросов
            <select
              value={examSize}
              onChange={(e) => onExamSizeChange(Number(e.target.value) as ExamSizeOption)}
            >
              {EXAM_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="study-hub__field">
            Сложность
            <select
              value={examDifficulty}
              onChange={(e) => onExamDifficultyChange(e.target.value as ExamDifficultyFilter)}
            >
              <option value="all">Все уровни</option>
              <option value="middle_plus">Middle+</option>
              <option value="senior">Senior</option>
            </select>
          </label>
          <label className="study-hub__field">
            Таймер на вопрос
            <select
              value={examQuestionSeconds}
              onChange={(e) => onExamQuestionSecondsChange(Number(e.target.value))}
              disabled={examWholeTimerOn}
            >
              <option value={0}>Без таймера</option>
              <option value={60}>60 сек</option>
              <option value={90}>90 сек</option>
              <option value={120}>120 сек</option>
            </select>
          </label>
        </div>
        <label className="study-hub__check">
          <input
            type="checkbox"
            checked={examWholeTimerOn}
            onChange={(e) => onExamWholeTimerOnChange(e.target.checked)}
          />
          <span>Таймер на весь экзамен</span>
        </label>
        {examWholeTimerOn ? (
          <label className="study-hub__field">
            Минут на экзамен
            <select
              value={examWholeMinutes}
              onChange={(e) => onExamWholeMinutesChange(Number(e.target.value))}
            >
              {EXAM_WHOLE_MINUTES_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </section>

      {weakTopics.length > 0 ? (
        <p className="study-hub__weak-hint">
          Слабые темы сейчас:{' '}
          {weakTopics.map((t) => `${t.label} (${t.percent}%)`).join(' · ')}
        </p>
      ) : null}

      <ul className="study-hub__list">
        {MODES.map((mode) => {
          const count = mode.countKey ? counts[mode.countKey] : undefined;
          const disabled =
            mode.id === 'exam'
              ? examPool === 0
              : mode.id === 'oral' || mode.id === 'write'
                ? counts.unlearned === 0
                : mode.countKey
                  ? count === 0
                  : counts.total === 0;
          return (
            <li key={mode.id}>
              <button
                type="button"
                className="study-mode-card"
                disabled={disabled}
                onClick={() => onStart(mode.id)}
              >
                <span className="study-mode-card__title">{mode.title}</span>
                <span className="study-mode-card__text">{mode.text}</span>
                {typeof count === 'number' ? (
                  <span className="study-mode-card__count">{ruCount(count, 'карточка', 'карточки', 'карточек')}</span>
                ) : (
                  <span className="study-mode-card__count">
                    {mode.id === 'exam'
                      ? examPool === 0
                        ? 'нет вопросов'
                        : `до ${Math.min(examSize, examPool)} вопр.`
                      : mode.id === 'write' || mode.id === 'oral'
                        ? `до ${writeSize} вопр.`
                        : `до ${writeSize} вопр.`}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
