import type { ReactNode } from 'react';

type EditorSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** На узком экране — шторка снизу; на десктопе — обычная панель в потоке. */
export function EditorSheet({ open, onClose, children }: EditorSheetProps) {
  if (!open) return null;

  return (
    <div className="editor-sheet">
      <button type="button" className="editor-sheet__backdrop" aria-label="Закрыть редактор" onClick={onClose} />
      <div className="editor-sheet__panel" role="dialog" aria-modal="true" aria-label="Редактор вопроса">
        <div className="editor-sheet__handle" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}