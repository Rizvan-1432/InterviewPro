import { useCallback, useEffect, useState } from 'react';
import {
  createQuestion,
  deleteQuestion,
  deleteQuestions,
  fetchQuestions,
  getAdminKey,
  getDefaultAdminKey,
  getDefaultApiUrl,
  updateQuestion,
  type QuestionRow,
} from './api';
import { checkConnection, ConnectionPanel } from './components/ConnectionPanel';
import { QuestionBoard } from './components/QuestionBoard';
import { QuestionEditor } from './components/QuestionEditor';
import { AdminAccessNote } from './components/AdminAccessNote';
import { SetupBanner } from './components/SetupBanner';
import { EditorSheet } from './components/EditorSheet';
import { useToast } from './components/Toast';
import { notifyQuestionsCatalogChanged } from './lib/questionsSync';
import { ensureUniqueQuestionId, suggestQuestionId } from './lib/suggestId';
import { CatalogImport } from './components/CatalogImport';
import { CategoryCounters } from './components/CategoryCounters';
import { validateCatalogRow } from './lib/catalogValidate';

const STORAGE_URL = 'interviewpro-admin-api-url';

function pluralQuestions(n: number): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return 'вопросов';
  if (last === 1) return 'вопрос';
  if (last >= 2 && last <= 4) return 'вопроса';
  return 'вопросов';
}

const emptyForm = (): QuestionRow => ({
  id: '',
  category: 'frontend',
  subcategory: 'html',
  difficulty: 'junior',
  title: '',
  answer: '',
  tags: [],
});

export function App() {
  const { showToast } = useToast();
  const [apiUrl, setApiUrl] = useState(() => {
    const stored = localStorage.getItem(STORAGE_URL) ?? '';
    if (import.meta.env.DEV && stored === 'http://localhost:3000') return '';
    if (stored) return stored;
    return getDefaultApiUrl();
  });
  const [adminKey, setAdminKeyState] = useState(() => getAdminKey() || getDefaultAdminKey());
  const [items, setItems] = useState<QuestionRow[]>([]);
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSubcategory, setFilterSubcategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<QuestionRow | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [keyOk, setKeyOk] = useState<boolean | null>(null);

  const runConnectionCheck = useCallback(async () => {
    await checkConnection(setApiOnline, setKeyOk);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchQuestions();
      setItems(data);
      setApiOnline(true);
      await runConnectionCheck();
    } catch (e) {
      setApiOnline(false);
      setItems([]);
      setError(e instanceof Error ? e.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }, [runConnectionCheck]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const resetFilters = () => {
    setQuery('');
    setFilterCategory('');
    setFilterSubcategory('');
    setFilterDifficulty('');
  };

  const openNew = () => {
    setIsNew(true);
    const draft = emptyForm();
    draft.id = ensureUniqueQuestionId(
      suggestQuestionId(draft.category, draft.subcategory ?? '', draft.title),
      items.map((q) => q.id),
    );
    setForm(draft);
    setError(null);
  };

  const openEdit = (row: QuestionRow) => {
    setIsNew(false);
    setForm({ ...row, tags: [...row.tags] });
    setError(null);
  };

  const submitForm = async () => {
    if (!form) return;
    setSaving(true);
    setError(null);
    let id = form.id.trim();
    if (isNew) {
      // Не переиспользуем занятый id вроде vibe-general-question — всегда уникализируем.
      const preferredBusy = items.some((q) => q.id.toLowerCase() === id.toLowerCase());
      const base =
        !id || preferredBusy
          ? suggestQuestionId(form.category, form.subcategory ?? '', form.title)
          : id;
      id = ensureUniqueQuestionId(
        base,
        items.map((q) => q.id),
      );
      if (id !== form.id) setForm({ ...form, id });
    }
    const payload: QuestionRow = {
      ...form,
      id,
      subcategory: form.subcategory?.trim() || undefined,
      framework: form.framework?.trim() || undefined,
      tags: form.tags.map((t) => t.trim()).filter(Boolean),
      createdAt: undefined,
      updatedAt: undefined,
    };
    const issues = validateCatalogRow(payload, 0);
    if (issues.length > 0) {
      setSaving(false);
      setError(issues.map((i) => i.message).join('\n'));
      showToast('Проверьте категорию и поля вопроса', 'error');
      return;
    }
    try {
      if (isNew) {
        const created = await createQuestion(payload);
        // API мог подобрать id-2, если пришёл занятый — синхронизируем форму.
        if (created.id !== id) setForm({ ...form, id: created.id });
      } else {
        await updateQuestion(form.id, payload);
      }
      setForm(null);
      await reload();
      notifyQuestionsCatalogChanged();
      showToast(isNew ? 'Вопрос создан' : 'Изменения сохранены', 'success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm(`Удалить вопрос ${id}?`)) return;
    setError(null);
    try {
      await deleteQuestion(id);
      if (form?.id === id) setForm(null);
      await reload();
      notifyQuestionsCatalogChanged();
      showToast('Вопрос удалён', 'success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  const onCatalogImport = async (rows: QuestionRow[], mode: 'create' | 'upsert') => {
    const existing = new Set(items.map((q) => q.id.toLowerCase()));
    const toCreate = rows.filter((r) => !existing.has(r.id.toLowerCase()));
    const toUpdate =
      mode === 'upsert' ? rows.filter((r) => existing.has(r.id.toLowerCase())) : [];

    setSaving(true);
    setError(null);
    let created = 0;
    let updated = 0;
    let failed = 0;
    try {
      for (const row of toCreate) {
        const payload: QuestionRow = {
          ...row,
          subcategory: row.subcategory?.trim() || undefined,
          framework: row.framework?.trim() || undefined,
          tags: row.tags.map((t) => t.trim()).filter(Boolean),
        };
        try {
          await createQuestion(payload);
          created += 1;
          existing.add(row.id.toLowerCase());
        } catch {
          failed += 1;
        }
      }
      for (const row of toUpdate) {
        const payload: QuestionRow = {
          ...row,
          subcategory: row.subcategory?.trim() || undefined,
          framework: row.framework?.trim() || undefined,
          tags: row.tags.map((t) => t.trim()).filter(Boolean),
        };
        try {
          await updateQuestion(row.id, payload);
          updated += 1;
        } catch {
          failed += 1;
        }
      }
      await reload();
      notifyQuestionsCatalogChanged();
      showToast(`Импорт: +${created} создано, ${updated} обновлено`, failed ? 'info' : 'success');
      if (failed) {
        setError(`Не удалось применить ${failed} записей (см. консоль / ответ API).`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка импорта');
    } finally {
      setSaving(false);
    }
  };

  const onBulkDelete = async (ids: string[]) => {
    if (ids.length === 0) return;
    const msg =
      ids.length === 1
        ? `Удалить вопрос ${ids[0]}?`
        : `Удалить ${ids.length} ${pluralQuestions(ids.length)}? Это нельзя отменить.`;
    if (!confirm(msg)) return;
    setError(null);
    try {
      const { deleted } = await deleteQuestions(ids);
      if (form?.id && ids.includes(form.id)) setForm(null);
      await reload();
      notifyQuestionsCatalogChanged();
      showToast(`Удалено вопросов: ${deleted}`, 'success');
      if (deleted !== ids.length) {
        setError(`Удалено ${deleted} из ${ids.length} (часть id не найдена в БД).`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка массового удаления');
    }
  };

  return (
    <div className="admin">
      <header className="admin__header">
        <h1>InterviewPro Admin</h1>
        <p className="admin__tagline">
          Каталог вопросов в PostgreSQL → ученики видят через API · Бакаев Ризван
        </p>
      </header>

      <AdminAccessNote />

      <ConnectionPanel
        apiUrl={apiUrl}
        onApiUrlChange={setApiUrl}
        adminKey={adminKey}
        onAdminKeyChange={setAdminKeyState}
        onApplied={() => void reload()}
        apiOnline={apiOnline}
        keyOk={keyOk}
        onCheck={runConnectionCheck}
      />

      {apiOnline === false ? <SetupBanner /> : null}

      <CategoryCounters items={items} />

      <CatalogImport
        existingItems={items}
        disabled={loading || saving || apiOnline === false}
        onImport={onCatalogImport}
      />

      {error ? (
        <pre className="error-box" role="alert">
          {error}
        </pre>
      ) : null}

      <QuestionBoard
        items={items}
        loading={loading}
        query={query}
        onQueryChange={setQuery}
        filterCategory={filterCategory}
        onFilterCategory={(v) => {
          setFilterCategory(v);
          setFilterSubcategory('');
        }}
        filterSubcategory={filterSubcategory}
        onFilterSubcategory={setFilterSubcategory}
        filterDifficulty={filterDifficulty}
        onFilterDifficulty={setFilterDifficulty}
        onAdd={openNew}
        onEdit={openEdit}
        onDelete={(id) => void onDelete(id)}
        onBulkDelete={(ids) => void onBulkDelete(ids)}
        onResetFilters={resetFilters}
      />

      <EditorSheet open={Boolean(form)} onClose={() => setForm(null)}>
        {form ? (
          <QuestionEditor
            form={form}
            isNew={isNew}
            saving={saving}
            existingIds={items.map((q) => q.id)}
            onChange={setForm}
            onSave={() => void submitForm()}
            onCancel={() => setForm(null)}
          />
        ) : null}
      </EditorSheet>
    </div>
  );
}