import { useMemo } from 'react';
import { CATEGORY_ORDER } from '@ip/constants/categories';
import { subcategoriesFor } from '@ip/constants/categorySubcategories';
import type { StudyCategoryId } from '@ip/constants/categories';
import { FRAMEWORK_LABELS, FRAMEWORK_SUBCATEGORY_ORDER } from '@ip/constants/frameworkSubcategories';
import { CATEGORY_LABELS } from '@ip/types';
import type { QuestionRow } from '../api';
import { ensureUniqueQuestionId, suggestQuestionId } from '../lib/suggestId';
import { FilterSelect } from './FilterSelect';
import { AnswerPreview } from './AnswerPreview';
import { validateCatalogRow } from '../lib/catalogValidate';

type QuestionEditorProps = {
  form: QuestionRow;
  isNew: boolean;
  saving: boolean;
  existingIds: string[];
  onChange: (next: QuestionRow) => void;
  onSave: () => void;
  onCancel: () => void;
};

const DIFFICULTIES = ['junior', 'middle', 'senior'] as const;

export function QuestionEditor({
  form,
  isNew,
  saving,
  existingIds,
  onChange,
  onSave,
  onCancel,
}: QuestionEditorProps) {
  const category = form.category as StudyCategoryId;
  const subs = useMemo(() => {
    if (!CATEGORY_ORDER.includes(category)) return [];
    return [...subcategoriesFor(category)];
  }, [category]);

  const showFramework = form.subcategory === 'frameworks';

  const buildUniqueId = () => {
    const base = suggestQuestionId(form.category, form.subcategory ?? '', form.title);
    return ensureUniqueQuestionId(base, existingIds);
  };

  const suggestId = () => {
    if (!isNew) return;
    onChange({
      ...form,
      id: buildUniqueId(),
    });
  };

  const validate = (): string | null => {
    if (!form.title.trim()) return 'Укажите заголовок';
    if (!form.answer.trim()) return 'Укажите ответ';
    if (!CATEGORY_ORDER.includes(category)) return 'Выберите категорию из списка приложения';
    const issues = validateCatalogRow(form, 0);
    if (issues.length > 0) return issues[0].message;
    return null;
  };

  const onSubmit = () => {
    const err = validate();
    if (err) {
      alert(err);
      return;
    }
    if (isNew && !form.id.trim()) {
      onChange({ ...form, id: buildUniqueId() });
    }
    onSave();
  };

  return (
    <section className="panel panel--editor" aria-label="Редактор вопроса">
      <h2 className="panel__title">{isNew ? 'Новый вопрос' : `Редактирование · ${form.id}`}</h2>
      <div className="editor-grid">
        <div className="field">
          <label htmlFor="q-id">ID</label>
          <div className="row">
            <input
              id="q-id"
              value={form.id}
              disabled={!isNew}
              onChange={(e) => onChange({ ...form, id: e.target.value })}
            />
            {isNew ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={suggestId}>
                Сгенерировать
              </button>
            ) : null}
          </div>
        </div>
        <div className="field">
          <span className="field__label">Категория</span>
          <FilterSelect
            aria-label="Категория"
            value={form.category}
            includeEmptyOption={false}
            placeholder={CATEGORY_LABELS[form.category as StudyCategoryId] ?? form.category}
            options={CATEGORY_ORDER.map((id) => ({ value: id, label: CATEGORY_LABELS[id] }))}
            onChange={(category) =>
              onChange({
                ...form,
                category,
                subcategory: '',
                framework: '',
              })
            }
          />
        </div>
        <div className="field">
          <span className="field__label">Подкатегория</span>
          <FilterSelect
            aria-label="Подкатегория"
            value={form.subcategory ?? ''}
            placeholder="— не выбрано —"
            disabled={subs.length === 0}
            options={subs.map((s) => ({ value: s.id, label: `${s.label} (${s.id})` }))}
            onChange={(subcategory) =>
              onChange({
                ...form,
                subcategory: subcategory || undefined,
                framework: subcategory === 'frameworks' ? form.framework : '',
              })
            }
          />
        </div>
        {showFramework ? (
          <div className="field">
            <span className="field__label">Фреймворк</span>
            <FilterSelect
              aria-label="Фреймворк"
              value={form.framework ?? ''}
              placeholder="— выбери стек —"
              options={FRAMEWORK_SUBCATEGORY_ORDER.map((id) => ({
                value: id,
                label: FRAMEWORK_LABELS[id],
              }))}
              onChange={(framework) => onChange({ ...form, framework: framework || undefined })}
            />
          </div>
        ) : null}
        <div className="field">
          <span className="field__label">Сложность</span>
          <FilterSelect
            aria-label="Сложность"
            value={form.difficulty}
            includeEmptyOption={false}
            placeholder={form.difficulty}
            options={DIFFICULTIES.map((d) => ({ value: d, label: d }))}
            onChange={(difficulty) => onChange({ ...form, difficulty })}
          />
        </div>
        <div className="field field--full">
          <label htmlFor="q-title">Вопрос</label>
          <input
            id="q-title"
            value={form.title}
            onChange={(e) => onChange({ ...form, title: e.target.value })}
          />
        </div>
        <div className="field field--full">
          <label htmlFor="q-answer">Ответ</label>
          <textarea
            id="q-answer"
            value={form.answer}
            onChange={(e) => onChange({ ...form, answer: e.target.value })}
          />
        </div>
        <div className="field field--full">
          <AnswerPreview title={form.title} answer={form.answer} />
        </div>
        <div className="field field--full">
          <label htmlFor="q-tags">Теги (через запятую)</label>
          <input
            id="q-tags"
            value={form.tags.join(', ')}
            onChange={(e) =>
              onChange({
                ...form,
                tags: e.target.value
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </div>
      <div className="row">
        <button type="button" className="btn btn--primary" disabled={saving} onClick={onSubmit}>
          {saving ? 'Сохранение…' : 'Сохранить в базу'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </section>
  );
}