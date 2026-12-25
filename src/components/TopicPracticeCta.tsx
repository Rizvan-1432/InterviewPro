import { ruCount } from '../utils/ruPlural';

type TopicPracticeCtaProps = {
  title: string;
  subtitle: string;
  total: number;
  unlearned: number;
  onStart: () => void;
};

export function TopicPracticeCta({ title, subtitle, total, unlearned, onStart }: TopicPracticeCtaProps) {
  if (total === 0) return null;

  return (
    <section className="topic-practice" aria-label="Практика по теме">
      <div className="topic-practice__copy">
        <p className="topic-practice__title">{title}</p>
        <p className="topic-practice__meta">
          {subtitle} · {unlearned > 0 ? ruCount(unlearned, 'новый', 'новых', 'новых') : 'повтор'} · {total} в теме
        </p>
      </div>
      <button type="button" className="btn btn--primary btn--shine topic-practice__btn" onClick={onStart}>
        Практиковать
      </button>
    </section>
  );
}