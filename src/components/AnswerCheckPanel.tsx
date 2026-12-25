import type { AnswerCheckResult } from '../lib/answerCheck';
import { ruCount } from '../utils/ruPlural';

type Props = {
  result: AnswerCheckResult;
  checking: boolean;
};

export function AnswerCheckPanel({ result, checking }: Props) {
  return (
    <section className="answer-check" aria-live="polite">
      <p className="answer-check__score">
        Покрытие эталона: <strong>{result.score}%</strong>
        {checking ? ' · уточняем через ИИ…' : result.source === 'ai' ? ' · оценка ИИ' : ' · локальная проверка'}
      </p>
      {result.covered.length > 0 ? (
        <div>
          <p className="answer-check__label">
            Закрыто: {ruCount(result.covered.length, 'пункт', 'пункта', 'пунктов')}
          </p>
          <ul className="answer-check__list answer-check__list--ok">
            {result.covered.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {result.missed.length > 0 ? (
        <div>
          <p className="answer-check__label">
            Пропущено: {ruCount(result.missed.length, 'пункт', 'пункта', 'пунктов')}
          </p>
          <ul className="answer-check__list answer-check__list--miss">
            {result.missed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="answer-check__ok">Ключевые пункты эталона на месте.</p>
      )}
      <p className="answer-check__follow">{result.followUp}</p>
    </section>
  );
}
