export type AppTab = 'home' | 'categories' | 'study' | 'learned' | 'profile';

const TABS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Главная' },
  { id: 'categories', label: 'Категории' },
  { id: 'study', label: 'Практика' },
  { id: 'learned', label: 'Выучено' },
  { id: 'profile', label: 'Профиль' },
];

type BottomNavProps = {
  active: AppTab;
  onChange: (tab: AppTab) => void;
};

function NavIcon({ tab }: { tab: AppTab }) {
  switch (tab) {
    case 'home':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z"
          />
        </svg>
      );
    case 'categories':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M4 5h7v7H4V5Zm9 0h7v7h-7V5ZM4 14h7v7H4v-7Zm9 0h7v7h-7v-7Z"
          />
        </svg>
      );
    case 'study':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M19 3H7a2 2 0 0 0-2 2v2H5a2 2 0 0 0 0 4h1v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-8 14H9v-6h2v6Zm4 0h-2v-6h2v6Z"
          />
        </svg>
      );
    case 'learned':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M12 2a5 5 0 0 0-5 5v1H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm0 2a3 3 0 0 1 3 3v1H9V7a3 3 0 0 1 3-3Z"
          />
        </svg>
      );
    case 'profile':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm-7 9a7 7 0 1 1 14 0H5Z"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav bottom-nav--pro" aria-label="Главная навигация">
      <div className="bottom-nav__inner">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={active === id ? 'bottom-nav__item bottom-nav__item--on' : 'bottom-nav__item'}
            aria-current={active === id ? 'page' : undefined}
            aria-label={label}
            onClick={() => onChange(id)}
          >
            <NavIcon tab={id} />
            <span className="bottom-nav__label">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}