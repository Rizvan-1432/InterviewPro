type PageHeaderProps = {
  eyebrow: string;
  title: string;
  lede?: string;
  back?: { label: string; onClick: () => void };
};

export function PageHeader({ eyebrow, title, lede, back }: PageHeaderProps) {
  return (
    <header className="page-header">
      {back ? (
        <button type="button" className="page-header__back" onClick={back.onClick}>
          <span className="page-header__back-icon" aria-hidden="true">
            ←
          </span>
          <span className="page-header__back-label">{back.label}</span>
        </button>
      ) : null}
      <p className="page-header__eyebrow">{eyebrow}</p>
      <h1 className="page-header__title">{title}</h1>
      {lede ? <p className="page-header__lede">{lede}</p> : null}
    </header>
  );
}