import type { StudyModeId } from '../../types/progress';
import type { WeakTopic } from '../../utils/studyDeck';

export type ModeCounts = {
  unlearned: number;
  learned: number;
  due: number;
  favorites: number;
  weak: number;
  total: number;
};

type StudyModeHubProps = {
  counts: ModeCounts;
  weakTopics: WeakTopic[];
  timerOn: boolean;
  timerSeconds: number;
  examSize: number;
  onTimerOnChange: (value: boolean) => void;
  onTimerSecondsChange: (value: number) => void;
  onExamSizeChange: (value: number) => void;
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
    id: 'write',
    title: 'Напиши / ответь вслух',
    text: 'Сначала свой ответ, потом сверка и самооценка.',
  },
  {
    id: 'exam',
    title: 'Мини-экзамен',
    text: 'Фиксированный набор вопросов, оценка и разбор ошибок.',
  },
];

export function StudyModeHub({
  counts,
  weakTopics,
  timerOn,
  timerSeconds,
  examSize,
  onTimerOnChange,
  onTimerSecondsChange,
  onExamSizeChange,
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
          Вопросы в экзамене / write
          <select value={examSize} onChange={(e) => onExamSizeChange(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </label>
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
          const disabled = mode.countKey ? count === 0 : counts.total === 0;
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
                  <span className="study-mode-card__count">{count} карт.</span>
                ) : (
                  <span className="study-mode-card__count">до {examSize} вопр.</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
