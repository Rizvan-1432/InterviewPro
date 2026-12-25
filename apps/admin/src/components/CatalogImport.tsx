import { useRef, useState } from 'react';
import { parseCatalogImportJson } from '../lib/catalogImport';
import type { QuestionRow } from '../api';

type Props = {
  disabled?: boolean;
  onImport: (rows: QuestionRow[], mode: 'create' | 'upsert') => Promise<void>;
};

const STARTER_JSON_URL = `${import.meta.env.BASE_URL}vibe-coder-starter.json`;

export function CatalogImport({ disabled, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [mode, setMode] = useState<'upsert' | 'create'>('upsert');

  const runImport = async (text: string) => {
    const rows = parseCatalogImportJson(text);
    if (rows.length === 0) throw new Error('В файле нет вопросов');
    setBusy(true);
    try {
      await onImport(rows, mode);
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    await runImport(text);
    if (fileRef.current) fileRef.current.value = '';
  };

  const onStarter = async () => {
    setBusy(true);
    try {
      const res = await fetch(STARTER_JSON_URL);
      if (!res.ok) throw new Error(`Не удалось загрузить ${STARTER_JSON_URL} (${res.status})`);
      await runImport(await res.text());
    } catch (e) {
      setBusy(false);
      throw e;
    }
  };

  const onPasteSubmit = async () => {
    await runImport(pasteText);
    setPasteText('');
    setPasteOpen(false);
  };

  return (
    <section className="panel" aria-labelledby="catalog-import-title">
      <h2 id="catalog-import-title" className="panel__title">
        Импорт каталога (JSON)
      </h2>
      <p className="admin__hint admin__hint--compact">
        Массив вопросов или обёртка <code>{`{ "questions": [ ... ] }`}</code>. При upsert существующие id
        обновляются.
      </p>
      <div className="catalog-import__actions">
        <label className="catalog-import__mode">
          Режим
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'upsert' | 'create')}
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
          onClick={() => void onStarter().catch((e) => alert(e instanceof Error ? e.message : String(e)))}
        >
          Vibe Coder — стартовый набор
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={disabled || busy}
          onClick={() => fileRef.current?.click()}
        >
          Файл JSON…
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={disabled || busy}
          onClick={() => setPasteOpen((v) => !v)}
        >
          Вставить JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) =>
            void onFile(e.target.files?.[0]).catch((err) =>
              alert(err instanceof Error ? err.message : String(err)),
            )
          }
        />
      </div>
      {pasteOpen ? (
        <div className="catalog-import__paste">
          <textarea
            className="catalog-import__textarea"
            rows={8}
            value={pasteText}
            placeholder='{ "questions": [ { "id": "...", "category": "vibe_coder", ... } ] }'
            onChange={(e) => setPasteText(e.target.value)}
            disabled={disabled || busy}
          />
          <button
            type="button"
            className="btn btn--primary"
            disabled={disabled || busy || !pasteText.trim()}
            onClick={() =>
              void onPasteSubmit().catch((err) => alert(err instanceof Error ? err.message : String(err)))
            }
          >
            Импортировать
          </button>
        </div>
      ) : null}
    </section>
  );
}

// Fix typo - I used motion.div instead of div - need to fix