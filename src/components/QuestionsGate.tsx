import type { ReactNode } from 'react';
import { useQuestionsState } from '../hooks/useQuestionsCatalog';
import { CatalogStatusBanner } from './CatalogStatusBanner';

type QuestionsGateProps = {
  children: ReactNode;
  onOpenProfile?: () => void;
};

export function QuestionsGate({ children, onOpenProfile }: QuestionsGateProps) {
  const state = useQuestionsState();

  if (state.status === 'loading' && state.questions.length === 0) {
    return (
      <div className="empty-panel empty-panel--screen">
        <p className="empty-panel__title">Загрузка каталога…</p>
        <p className="empty-panel__text">
          Подключаемся к API. Если сервер на Render спал, первый ответ может занять несколько секунд.
        </p>
      </div>
    );
  }

  if (state.status === 'error' && state.questions.length === 0) {
    return (
      <div className="empty-panel empty-panel--screen">
        <p className="empty-panel__title">Каталог недоступен</p>
        <p className="empty-panel__text">{state.message}</p>
        {onOpenProfile ? (
          <button type="button" className="btn btn--primary btn--shine" onClick={onOpenProfile}>
            Открыть профиль
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <CatalogStatusBanner onOpenProfile={onOpenProfile} />
      {children}
    </>
  );
}