import { useRef, useState } from 'react';
import { useToast } from './Toast';
import type { QuestionRow } from '../api';
import { exportCatalogCsv, exportCatalogJson } from '../lib/catalogExport';
import { parseCatalogImportText } from '../lib/catalogImport';
import { buildImportPlan, type ImportMode, type ImportPlanRow } from '../lib/catalogImportPlan';
import { CatalogImportPreview } from './CatalogImportPreview';

type Props = {
  existingItems: QuestionRow[];
  disabled?: boolean;
  onImport: (rows: QuestionRow[], mode: ImportMode) => Promise<void>;
};

const STARTER_JSON_URL = `${import.meta.env.BASE_URL}vibe-coder-starter.json`;
const SENIOR_JSON_URL = `${import.meta.env.BASE_URL}senior-practical-pack.json`;

export function CatalogImport({ existingItems, disabled, onImport }: Props) {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [mode, setMode] = useState<ImportMode>('upsert');
  const [plan, setPlan] = useState<ImportPlanRow[] | null>(null);

  const openPreview = (text: string, filename?: string) => {
    setImportError(null);
    const rows = parseCatalogImportText(text, filename);
    if (rows.length === 0) throw new Error('В файле нет вопросов');
    setPlan(buildImportPlan(rows, existingItems, mode));
  };

  const showImportError = (e: unknown) => {
    const message = e instanceof Error ? e.message : String(e);
    setImportError(message);
    showToast('Импорт не прошёл проверку', 'error');
  };

  const confirmPlan = async () => {
    if (!plan) return;
    const toApply = plan.filter((p) => p.action !== 'skip').map((p) => p.row);
    if (toApply.length === 0) {
      showImportError(new Error('Нечего публиковать — все строки пропущены.'));
      setPlan(null);
      return;
    }
    setBusy(true);
    try {
      await onImport(toApply, mode);
      setPlan(null);
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      openPreview(await file.text(), file.name);
    } catch (e) {
      showImportError(e);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const loadPack = async (url: string, filename: string) => {
    setBusy(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Не удалось загрузить ${url} (${res.status})`);
      openPreview(await res.text(), filename);
    } catch (e) {
      showImportError(e);
    } finally {
      setBusy(false);
    }
  };

  const onPasteSubmit = () => {
    try {
      openPreview(pasteText, 'paste.json');
      setPasteText('');
      setPasteOpen(false);
    } catch (e) {
      showImportError(e);
    }
  };

  return (
    <>
      <section className="panel" aria-labelledby="catalog-import-title">
        <h2 id="catalog-import-title" className="panel__title">
          Импорт и экспорт каталога
        </h2>
        <p className="admin__hint admin__hint--compact">
          JSON или CSV (колонки: id, category, subcategory, framework, difficulty, title, answer, tags через |).
          Категория должна быть из списка приложения. Перед записью в БД — превью, проверка дубликатов по{' '}
          <strong>title</strong> и отказ неизвестных категорий.
        </p>
        <div className="catalog-import__actions">
          <label className="catalog-import__mode">
            Режим импорта
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ImportMode)}
              disabled={disabled || busy}
            >
              <option value="upsert">Создать + обновить по id</option>
              <option value="create">Только новые (пропустить занятые id)</option>
            </select>
          </label>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={disabled || busy}
            onClick={() => void loadPack(STARTER_JSON_URL, 'vibe-coder-starter.json')}
          >
            Vibe Coder — стартовый набор
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={disabled || busy}
            onClick={() => void loadPack(SENIOR_JSON_URL, 'senior-practical-pack.json')}
          >
            Senior и практические кейсы
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={disabled || busy}
            onClick={() => fileRef.current?.click()}
          >
            Файл JSON/CSV…
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={disabled || busy}
            onClick={() => setPasteOpen((v) => !v)}
          >
            Вставить текст
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={disabled || existingItems.length === 0}
            onClick={() => exportCatalogJson(existingItems)}
          >
            Скачать JSON
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={disabled || existingItems.length === 0}
            onClick={() => exportCatalogCsv(existingItems)}
          >
            Скачать CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json,text/csv,.csv"
            hidden
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
        </div>
        {importError ? (
          <pre className="error-box" role="alert">
            {importError}
          </pre>
        ) : null}
        {pasteOpen ? (
          <div className="catalog-import__paste">
            <textarea
              className="catalog-import__textarea"
              rows={8}
              value={pasteText}
              placeholder="JSON или CSV с заголовком в первой строке"
              onChange={(e) => setPasteText(e.target.value)}
              disabled={disabled || busy}
            />
            <button
              type="button"
              className="btn btn--primary"
              disabled={disabled || busy || !pasteText.trim()}
              onClick={onPasteSubmit}
            >
              Превью импорта
            </button>
          </div>
        ) : null}
      </section>
      {plan ? (
        <CatalogImportPreview
          plan={plan}
          busy={busy}
          onCancel={() => setPlan(null)}
          onConfirm={() => void confirmPlan()}
        />
      ) : null}
    </>
  );
}