import { CATEGORY_LABELS } from '@ip/types';
import type { QuestionRow } from '../api';

export type SortMode = 'date' | 'difficulty' | 'category';

const DIFF_ORDER: Record<string, number> = { junior: 0, middle: 1, senior: 2 };

function createdAtMs(row: QuestionRow): number {
  const raw = row.createdAt ?? '';
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
}

/**
 * `date` = порядок добавления (как с API: старые сверху).
 * Не используем updatedAt — иначе новый/изменённый уезжает наверх.
 */
export function sortQuestions(list: QuestionRow[], mode: SortMode): QuestionRow[] {
  const out = [...list];
  switch (mode) {
    case 'date':
      out.sort((a, b) => {
        const da = createdAtMs(a);
        const db = createdAtMs(b);
        if (da !== db) return da - db;
        // Стабильный запасной ключ: id с суффиксом -2 не должен прыгать выше первого.
        return a.id.localeCompare(b.id, 'en');
      });
      break;
    case 'difficulty':
      out.sort((a, b) => {
        const d = (DIFF_ORDER[a.difficulty] ?? 9) - (DIFF_ORDER[b.difficulty] ?? 9);
        if (d !== 0) return d;
        const byDate = createdAtMs(a) - createdAtMs(b);
        if (byDate !== 0) return byDate;
        return a.title.localeCompare(b.title, 'ru');
      });
      break;
    case 'category':
      out.sort((a, b) => {
        const la = (CATEGORY_LABELS as Record<string, string>)[a.category] ?? a.category;
        const lb = (CATEGORY_LABELS as Record<string, string>)[b.category] ?? b.category;
        const c = la.localeCompare(lb, 'ru');
        if (c !== 0) return c;
        const byDate = createdAtMs(a) - createdAtMs(b);
        if (byDate !== 0) return byDate;
        return a.title.localeCompare(b.title, 'ru');
      });
      break;
    default:
      break;
  }
  return out;
}

export function formatQuestionDate(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}
