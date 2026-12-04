import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_ORDER, type StudyCategoryId } from '@ip/constants/categories';
import { subcategoriesFor, subcategoryLabel } from '@ip/constants/categorySubcategories';
import { CATEGORY_LABELS } from '@ip/types';
import type { QuestionRow } from '../api';
import { formatQuestionDate, sortQuestions, type SortMode } from '../lib/sortQuestions';
import { FilterSelect } from './FilterSelect';

/** v2: «date» = createdAt ASC (порядок добавления), не updatedAt DESC. */
const SORT_STORAGE = 'interviewpro-admin-sort-v2';

type QuestionBoardProps = {
  items: QuestionRow[];
  loading: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  filterCategory: string;
  onFilterCategory: (v: string) => void;
  filterSubcategory: string;
  onFilterSubcategory: (v: string) => void;
  filterDifficulty: string;
  onFilterDifficulty: (v: string) => void;
  onAdd: () => void;
  onEdit: (row: QuestionRow) => void;
  onDelete: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
  onResetFilters: () => void;
};

export function QuestionBoard({
  items,
  loading,
  query,
  onQueryChange,
  filterCategory,
  onFilterCategory,
  filterSubcategory,
  onFilterSubcategory,
  filterDifficulty,
  onFilterDifficulty,
  onAdd,
  onEdit,
  onDelete,
  onBulkDelete,
  onResetFilters,
}: QuestionBoardProps) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [sortMode, setSortMode] = useState<SortMode>(() => {
    const s = localStorage.getItem(SORT_STORAGE);
    return s === 'difficulty' || s === 'category' ? s : 'date';
  });

  useEffect(() => {
    localStorage.setItem(SORT_STORAGE, sortMode);
  }, [sortMode]);
  const filtersActive = Boolean(query || filterCategory || filterSubcategory || filterDifficulty);
  const stats = useMemo(() => {
    const byDiff: Record<string, number> = { junior: 0, middle: 0, senior: 0 };
    for (const q of items) {
      byDiff[q.difficulty] = (byDiff[q.difficulty] ?? 0) + 1;
    }
    return { total: items.length, byDiff };
  }, [items]);

  const subcategoryOptions = useMemo(() => {
    if (filterCategory && CATEGORY_ORDER.includes(filterCategory as StudyCategoryId)) {
      return subcategoriesFor(filterCategory as StudyCategoryId).map((s) => ({
        id: s.id,
        label: s.label,
      }));
    }
    const ids = new Set<string>();
    for (const q of items) {
      if (q.subcategory) ids.add(q.subcategory);
    }
    return [...ids].sort().map((id) => ({ id, label: id }));
  }, [filterCategory, items]);

  const filtered = useMemo(() => {
    let list = items;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (it) =>
          it.id.toLowerCase().includes(q) ||
          it.title.toLowerCase().includes(q) ||
          it.answer.toLowerCase().includes(q) ||
          it.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (filterCategory) list = list.filter((it) => it.category === filterCategory);
    if (filterSubcategory) list = list.filter((it) => it.subcategory === filterSubcategory);
    if (filterDifficulty) list = list.filter((it) => it.difficulty === filterDifficulty);
    return sortQuestions(list, sortMode);
  }, [filterCategory, filterDifficulty, filterSubcategory, items, query, sortMode]);

  const categoryOptions = useMemo(
    () => CATEGORY_ORDER.map((id) => ({ id, label: CATEGORY_LABELS[id] })),
    [],
  );

  const filteredIds = useMemo(() => filtered.map((r) => r.id), [filtered]);
  const allFilteredSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selected.has(id));
  const someFilteredSelected = filteredIds.some((id) => selected.has(id));

  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((id) => items.some((q) => q.id === id)));
      return next.size === prev.size ? prev : next;
    });
  }, [items]);

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllFiltered = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const id of filteredIds) next.delete(id);
      } else {
        for (const id of filteredIds) next.add(id);
      }
      return next;
    });
  };

  const clearSelection = () => setSelected(new Set());

  const selectedCount = selected.size;
  const selectedInView = filteredIds.filter((id) => selected.has(id)).length;

  return (
    <section className="panel" aria-label="Каталог вопросов">
      <div className="stats-row">
        <span className="stat">Всего: {stats.total}</span>
        <span className="stat">Junior: {stats.byDiff.junior ?? 0}</span>
        <span className="stat">Middle: {stats.byDiff.middle ?? 0}</span>
        <span className="stat">Senior: {stats.byDiff.senior ?? 0}</span>
        <span className="stat stat--accent">Показано: {filtered.length}</span>
      </div>

      <div className="board-sort">
        <span className="board-sort__label">Сортировка</span>
        <SortTabs value={sortMode} onChange={setSortMode} />
      </div>

      <BoardToolbar
        query={query}
        onQueryChange={onQueryChange}
        filterCategory={filterCategory}
        onFilterCategory={onFilterCategory}
        filterSubcategory={filterSubcategory}
        onFilterSubcategory={onFilterSubcategory}
        subcategoryOptions={subcategoryOptions}
        filterDifficulty={filterDifficulty}
        onFilterDifficulty={onFilterDifficulty}
        categoryOptions={categoryOptions}
        onAdd={onAdd}
        onResetFilters={onResetFilters}
      />

      {filtered.length > 0 ? (
        <div className="select-bar" role="group" aria-label="Массовое выделение">
          <button type="button" className="btn btn--ghost btn--sm" onClick={toggleAllFiltered}>
            {allFilteredSelected ? 'Снять все' : 'Выбрать все'}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={clearSelection}
            disabled={selectedCount === 0}
          >
            Очистить выбор
          </button>
          <span className="select-bar__meta">
            В текущем списке: <strong>{filtered.length}</strong>
          </span>
        </div>
      ) : null}

      {loading ? <p className="admin__hint">Загрузка…</p> : null}

      {selectedCount > 0 ? (
        <div className="bulk-bar" role="status">
          <span>
            Выбрано: <strong>{selectedCount}</strong>
            {filtered.length !== items.length ? ` (в таблице: ${selectedInView})` : ''}
          </span>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => onBulkDelete([...selected])}
          >
            Удалить выбранные
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearSelection}>
            Снять выделение
          </button>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th className="table__check">
                <input
                  type="checkbox"
                  className="table__checkbox"
                  aria-label="Выделить все в текущей выборке"
                  checked={allFilteredSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = !allFilteredSelected && someFilteredSelected;
                  }}
                  onChange={toggleAllFiltered}
                  disabled={filtered.length === 0}
                />
              </th>
              <th>Заголовок</th>
              <th>Категория / тема</th>
              <th>Уровень</th>
              <th aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, index) => (
              <tr
                key={row.id}
                className={`question-card table__row--level-${row.difficulty}${selected.has(row.id) ? ' table__row--selected' : ''}`}
                data-difficulty={row.difficulty}
              >
                <td className="table__check">
                  <input
                    type="checkbox"
                    className="table__checkbox"
                    aria-label={`Выделить ${row.id}`}
                    checked={selected.has(row.id)}
                    onChange={() => toggleRow(row.id)}
                  />
                </td>
                <td>
                  <div className="table__title">
                    <span className="table__ord" title="Порядок добавления">
                      #{index + 1}
                    </span>{' '}
                    {row.title}
                  </div>
                  <div className="table__meta">
                    {row.id}
                    {row.createdAt ? (
                      <>
                        {' · '}
                        <span className="table__date">доб. {formatQuestionDate(row.createdAt)}</span>
                      </>
                    ) : null}
                  </div>
                </td>
                <td>
                  {(CATEGORY_LABELS as Record<string, string>)[row.category] ?? row.category}
                  {row.subcategory ? (
                    <>
                      {' · '}
                      {CATEGORY_ORDER.includes(row.category as StudyCategoryId)
                        ? (subcategoryLabel(row.category as StudyCategoryId, row.subcategory) ?? row.subcategory)
                        : row.subcategory}
                    </>
                  ) : null}
                </td>
                <td>
                  <span className={`pill pill--${row.difficulty}`}>{row.difficulty}</span>
                </td>
                <td className="table__actions">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => onEdit(row)}>
                    Изменить
                  </button>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => onDelete(row.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 ? (
          <p className="admin__hint admin__hint--center">
            Список пуст — API не отдал вопросы. Запусти <code>npm run dev:api</code> и нажми «Сохранить и
            загрузить вопросы».
          </p>
        ) : null}
        {!loading && items.length > 0 && filtered.length === 0 ? (
          <EmptyFiltersMessage onResetFilters={onResetFilters} filtersActive={filtersActive} />
        ) : null}
      </div>
    </section>
  );
}

function EmptyFiltersMessage({
  onResetFilters,
  filtersActive,
}: {
  onResetFilters: () => void;
  filtersActive: boolean;
}) {
  return (
    <div className="admin__hint admin__hint--center">
      <p style={{ margin: '0 0 10px' }}>
        {filtersActive
          ? 'Ни один вопрос не подходит под фильтры (категория / подтема / уровень / поиск).'
          : 'Список скрыт фильтрами.'}
      </p>
      <button type="button" className="btn btn--ghost" onClick={onResetFilters}>
        Сбросить фильтры
      </button>
    </div>
  );
}

function SortTabs({ value, onChange }: { value: SortMode; onChange: (m: SortMode) => void }) {
  const tabs: { id: SortMode; label: string }[] = [
    { id: 'date', label: 'По порядку' },
    { id: 'difficulty', label: 'Уровень' },
    { id: 'category', label: 'Категория' },
  ];
  return (
    <div className="sort-tabs" role="tablist" aria-label="Сортировка списка">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          className={`sort-tabs__btn${value === t.id ? ' sort-tabs__btn--active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function BoardToolbar({
  query,
  onQueryChange,
  filterCategory,
  onFilterCategory,
  filterSubcategory,
  onFilterSubcategory,
  subcategoryOptions,
  filterDifficulty,
  onFilterDifficulty,
  categoryOptions,
  onAdd,
  onResetFilters,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  filterCategory: string;
  onFilterCategory: (v: string) => void;
  filterSubcategory: string;
  onFilterSubcategory: (v: string) => void;
  subcategoryOptions: { id: string; label: string }[];
  filterDifficulty: string;
  onFilterDifficulty: (v: string) => void;
  categoryOptions: { id: string; label: string }[];
  onAdd: () => void;
  onResetFilters: () => void;
}) {
  const subDisabled = !filterCategory;
  return (
    <div className="toolbar">
      <input
        type="search"
        className="toolbar__search"
        placeholder="Поиск по id, тексту, тегам…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <FilterSelect
        aria-label="Категория"
        value={filterCategory}
        placeholder="Все категории"
        options={categoryOptions.map((c) => ({ value: c.id, label: c.label }))}
        onChange={onFilterCategory}
      />
      <FilterSelect
        aria-label="Подкатегория"
        value={filterSubcategory}
        placeholder="Все подтемы"
        disabled={subDisabled}
        options={subcategoryOptions.map((s) => ({ value: s.id, label: s.label }))}
        onChange={onFilterSubcategory}
      />
      <FilterSelect
        aria-label="Сложность"
        value={filterDifficulty}
        placeholder="Все уровни"
        options={[
          { value: 'junior', label: 'Junior' },
          { value: 'middle', label: 'Middle' },
          { value: 'senior', label: 'Senior' },
        ]}
        onChange={onFilterDifficulty}
      />
      <button type="button" className="btn btn--ghost" onClick={onResetFilters} title="Сбросить фильтры">
        Сброс
      </button>
      <button type="button" className="btn btn--primary" onClick={onAdd}>
        + Новый вопрос
      </button>
    </div>
  );
}