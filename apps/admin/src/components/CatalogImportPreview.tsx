import type { ImportPlanRow } from '../lib/catalogImportPlan';
import { planSummary } from '../lib/catalogImportPlan';

type Props = {
  plan: ImportPlanRow[];
  onCancel: () => void;
  onConfirm: () => void;
  busy?: boolean;
};

const PREVIEW_LIMIT = 40;

export function CatalogImportPreview({ plan, onCancel, onConfirm, busy }: Props) {
  const preview = plan.slice(0, PREVIEW_LIMIT);
  const rest = plan.length - preview.length;

  return (
    <div className="import-preview" role="dialog" aria-modal="true" aria-labelledby="import-preview-title">
      <div className="import-preview__backdrop" onClick={onCancel} aria-hidden="true" />
      <div className="import-preview__panel">
        <h2 id="import-preview-title" className="panel__title">
          Превью импорта
        </h2>
        <p className="admin__hint admin__hint--compact">{planSummary(plan)}</p>
        <div className="import-preview__table-wrap">
          <table className="import-preview__table">
            <thead>
              <tr>
                <th>Действие</th>
                <th>id</th>
                <th>категория</th>
                <th>уровень</th>
                <th>title</th>
                <th>title / дубли</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((entry, i) => (
                <tr key={`${entry.row.id}-${i}`} className={entry.titleWarnings.length ? 'import-preview__warn' : ''}>
                  <td>
                    {entry.action === 'create' ? 'создать' : entry.action === 'update' ? 'обновить' : 'пропуск'}
                  </td>
                  <td>
                    <code>{entry.row.id}</code>
                  </td>
                  <td>{entry.row.category}</td>
                  <td>{entry.row.difficulty}</td>
                  <td>{entry.row.title}</td>
                  <td>
                    {entry.titleWarnings.length ? (
                      <ul className="import-preview__warnings">
                        {entry.titleWarnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rest > 0 ? (
          <p className="admin__hint admin__hint--compact">… и ещё {rest} строк(и)</p>
        ) : null}
        <div className="import-preview__actions">
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={onCancel}>
            Отмена
          </button>
          <button type="button" className="btn btn--primary" disabled={busy} onClick={onConfirm}>
            Опубликовать в каталог
          </button>
        </div>
      </div>
    </div>
  );
}