import type { StudyStatsSummary } from '../lib/practiceStats';

type StudyStatsPanelProps = {
  stats: StudyStatsSummary;
  variant?: 'home' | 'profile';
};

function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function StudyStatsPanel({ stats, variant = 'home' }: StudyStatsPanelProps) {
  const { week } = stats;
  const confident = week.good + week.easy;
  const shaky = week.again + week.hard;
  const confidentPct = pct(confident, week.reviews);
  const hasActivity = week.reviews > 0;

  if (variant === 'home') {
    return (
      <section className="home-stats" aria-labelledby="home-stats-title">
        <h2 id="home-stats-title" className="section-title section-title--home">
          Неделя в цифрах
        </h2>
        <ul className="home-stats__grid">
          <li className="home-stats__card">
            <span className="home-stats__value">{week.reviews}</span>
            <span className="home-stats__label">повторов за 7 дней</span>
          </li>
          <li className="home-stats__card">
            <span className="home-stats__value">{stats.streakDays}</span>
            <span className="home-stats__label">дней подряд</span>
          </li>
          <li className="home-stats__card">
            <span className="home-stats__value">{hasActivity ? `${confidentPct}%` : '—'}</span>
            <span className="home-stats__label">уверенных оценок</span>
          </li>
        </ul>
        {hasActivity ? (
          <p className="home-stats__hint">
            Хорошо / легко: {confident} · снова / сложно: {shaky}
            {stats.dueSoon > 0 ? ` · к повтору сейчас: ${stats.dueSoon}` : ''}
          </p>
        ) : (
          <p className="home-stats__hint">Пока нет оценок за неделю — начните с «К повтору» или категории.</p>
        )}
      </section>
    );
  }

  return (
    <section className="profile-stats panel panel--soft" aria-labelledby="profile-stats-title">
      <h2 id="profile-stats-title" className="section-title">
        Статистика практики
      </h2>
      <ul className="profile-stats__grid">
        <li>
          <span className="profile-stats__value">{week.reviews}</span>
          <span className="profile-stats__label">повторов за 7 дней</span>
        </li>
        <li>
          <span className="profile-stats__value">{stats.streakDays}</span>
          <span className="profile-stats__label">дней подряд</span>
        </li>
        <li>
          <span className="profile-stats__value">{stats.activeDaysThisWeek}</span>
          <span className="profile-stats__label">активных дней</span>
        </li>
        <li>
          <span className="profile-stats__value">{stats.dueSoon}</span>
          <span className="profile-stats__label">к повтору</span>
        </li>
      </ul>

      {hasActivity ? (
        <div className="profile-stats__grades" aria-label="Оценки за неделю">
          <div className="profile-stats__grade-row">
            <span>Снова</span>
            <span className="profile-stats__grade-bar">
              <span className="profile-stats__grade-fill profile-stats__grade-fill--again" style={{ width: `${pct(week.again, week.reviews)}%` }} />
            </span>
            <span>{week.again}</span>
          </div>
          <div className="profile-stats__grade-row">
            <span>Сложно</span>
            <span className="profile-stats__grade-bar">
              <span className="profile-stats__grade-fill profile-stats__grade-fill--hard" style={{ width: `${pct(week.hard, week.reviews)}%` }} />
            </span>
            <span>{week.hard}</span>
          </div>
          <div className="profile-stats__grade-row">
            <span>Хорошо</span>
            <span className="profile-stats__grade-bar">
              <span className="profile-stats__grade-fill profile-stats__grade-fill--good" style={{ width: `${pct(week.good, week.reviews)}%` }} />
            </span>
            <span>{week.good}</span>
          </div>
          <div className="profile-stats__grade-row">
            <span>Легко</span>
            <span className="profile-stats__grade-bar">
              <span className="profile-stats__grade-fill profile-stats__grade-fill--easy" style={{ width: `${pct(week.easy, week.reviews)}%` }} />
            </span>
            <span>{week.easy}</span>
          </div>
        </div>
      ) : (
        <p className="profile-stats__empty">Оценки в практике за последние 7 дней появятся здесь.</p>
      )}

      {stats.categoriesThisWeek.length > 0 ? (
        <div className="profile-stats__cats">
          <h3 className="profile-stats__cats-title">Темы за неделю</h3>
          <ul className="profile-stats__cats-list">
            {stats.categoriesThisWeek.map((c) => (
              <li key={c.id}>
                <span>{c.label}</span>
                <span>{c.reviews}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="profile-stats__foot">Всего «снова» по карточкам: {stats.totalLapses}</p>
    </section>
  );
}