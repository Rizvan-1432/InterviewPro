import { CATEGORY_LABELS } from '@ip/types';
import type { QuestionRow } from '../api';

export type SortMode = 'date' | 'difficulty' | 'category';

const DIFF_ORDER: Record<string, number> = { junior: 0, middle: 1, senior: 2 };

export function sortQuestions(list: QuestionRow[], mode: SortMode): QuestionRow[] {
  const out = [...list];
  switch (mode) {
    case 'date':
      // Порядок добавления: первый созданный — сверху (createdAt ASC).
      out.sort((a, b) => {
        const da = Date.parse(a.createdAt ?? '') || 0;
        const db = Date.parse(b.createdAt ?? '') || 0;
        if (da !== db) return da - db;
        return a.id.localeCompare(b.id);
      });
      break;
    case 'difficulty':
      out.sort((a, b) => {
        const d = (DIFF_ORDER[a.difficulty] ?? 9) - (DIFF_ORDER[b.difficulty] ?? 9);
        if (d !== 0) return d;
        return a.title.localeCompare(b.title, 'ru');
      });
      break;
    case 'category':
      out.sort((a, b) => {
        const la = (CATEGORY_LABELS as Record<string, string>)[a.category] ?? a.category;
        const lb = (CATEGORY_LABELS as Record<string, string>)[b.category] ?? b.category;
        const c = la.localeCompare(lb, 'ru');
        if (c !== 0) return c;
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