import type { ReactNode } from 'react';
import { useQuestionsState } from '../hooks/useQuestionsCatalog';

export function QuestionsGate({ children }: { children: ReactNode }) {
  const state = useQuestionsState();

  if (state.status === 'loading') {
    return (
      <div className="empty-panel" style={{ margin: 24 }}>
        <p className="empty-panel__title">Загрузка вопросов…</p>
        <p className="empty-panel__text">Если API недоступен, подставим встроенный каталог.</p>
      </div>
    );
  }

  return (
    <>
      {state.status === 'error' ? (
        <p className="sr-only" role="status">
          {state.message}
        </p>
      ) : null}
      {children}
    </>
  );
}