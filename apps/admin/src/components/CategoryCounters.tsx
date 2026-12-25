import { CATEGORY_ORDER } from '@ip/constants/categories';
import { CATEGORY_LABELS } from '@ip/types';
import type { QuestionRow } from '../api';

type Props = {
  items: QuestionRow[];
};

export function CategoryCounters({ items }: Props) {
  return (
    <section className="panel category-counters" aria-labelledby="category-counters-title">
      <h2 id="category-counters-title" className="panel__title">
        Вопросы по категориям
      </h2>
      <p className="admin__hint admin__hint--compact">
        Новые вопросы можно сохранить только в существующие категории приложения.
      </p>
      <div className="category-counters__table-wrap">
        <table className="category-counters__table">
          <thead>
            <tr>
              <th>Категория</th>
              <th>Junior</th>
              <th>Middle</th>
              <th>Senior</th>
              <th>Всего</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORY_ORDER.map((id) => {
              const rows = items.filter((q) => q.category === id);
              const junior = rows.filter((q) => q.difficulty === 'junior').length;
              const middle = rows.filter((q) => q.difficulty === 'middle').length;
              const senior = rows.filter((q) => q.difficulty === 'senior').length;
              return (
                <tr key={id} className={senior === 0 ? 'category-counters__row--empty-senior' : ''}>
                  <td>{CATEGORY_LABELS[id]}</td>
                  <td>{junior}</td>
                  <td>{middle}</td>
                  <td>{senior}</td>
                  <td>{rows.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
