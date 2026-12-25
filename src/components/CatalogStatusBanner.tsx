import { catalogBannerMessage, shouldShowCatalogBanner } from '../lib/catalogStatus';
import { useQuestionsCatalog } from '../hooks/useQuestionsCatalog';

type CatalogStatusBannerProps = {
  onOpenProfile?: () => void;
};

export function CatalogStatusBanner({ onOpenProfile }: CatalogStatusBannerProps) {
  const { state } = useQuestionsCatalog();

  if (!shouldShowCatalogBanner(state)) return null;

  const message = catalogBannerMessage(state);
  if (!message) return null;

  const isError = state.status === 'error';
  const isEmpty = state.status === 'ready' && state.questions.length === 0;

  return (
    <div
      className={
        isError
          ? 'catalog-banner catalog-banner--error'
          : isEmpty
            ? 'catalog-banner catalog-banner--empty'
            : 'catalog-banner catalog-banner--offline'
      }
      role={isError ? 'alert' : 'status'}
    >
      <p className="catalog-banner__text">{message}</p>
      {onOpenProfile ? (
        <button type="button" className="catalog-banner__action" onClick={onOpenProfile}>
          Профиль → каталог
        </button>
      ) : null}
    </div>
  );
}