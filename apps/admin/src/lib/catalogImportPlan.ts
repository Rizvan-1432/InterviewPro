import type { QuestionRow } from '../api';
import { ensureUniqueQuestionId, suggestQuestionId } from './suggestId';

export type ImportMode = 'upsert' | 'create';

export type ImportPlanRow = {
  row: QuestionRow;
  action: 'create' | 'update' | 'skip';
  titleWarnings: string[];
};

export function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

function titleIndex(existing: QuestionRow[]): Map<string, QuestionRow[]> {
  const map = new Map<string, QuestionRow[]>();
  for (const q of existing) {
    const key = normalizeTitle(q.title);
    if (!key) continue;
    const list = map.get(key) ?? [];
    list.push(q);
    map.set(key, list);
  }
  return map;
}

export function buildImportPlan(
  rows: QuestionRow[],
  existing: QuestionRow[],
  mode: ImportMode,
): ImportPlanRow[] {
  const byId = new Map(existing.map((q) => [q.id.toLowerCase(), q]));
  const byTitle = titleIndex(existing);
  const existingIds = new Set(existing.map((q) => q.id.toLowerCase()));
  const batchTitleHits = new Map<string, number>();

  const plan: ImportPlanRow[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    let row = { ...rows[i], tags: [...rows[i].tags] };
    const titleWarnings: string[] = [];

    if (!row.id.trim()) {
      row = {
        ...row,
        id: suggestQuestionId(row.category, row.subcategory ?? '', row.title),
      };
    }
    row.id = ensureUniqueQuestionId(row.id, [...existingIds, ...plan.map((p) => p.row.id)]);

    const titleKey = normalizeTitle(row.title);
    if (titleKey) {
      const inDb = (byTitle.get(titleKey) ?? []).filter((q) => q.id.toLowerCase() !== row.id.toLowerCase());
      for (const dup of inDb) {
        titleWarnings.push(`в БД: «${dup.title.slice(0, 40)}…» (${dup.id})`);
      }
      const batchCount = batchTitleHits.get(titleKey) ?? 0;
      if (batchCount > 0) {
        titleWarnings.push(`дубликат в файле (#${batchCount + 1} с тем же title)`);
      }
      batchTitleHits.set(titleKey, batchCount + 1);
    }

    const ex = byId.get(row.id.toLowerCase());
    let action: ImportPlanRow['action'];
    if (ex) {
      action = mode === 'upsert' ? 'update' : 'skip';
    } else {
      action = 'create';
    }

    plan.push({ row, action, titleWarnings });
  }

  return plan;
}

export function planSummary(plan: ImportPlanRow[]): string {
  const create = plan.filter((p) => p.action === 'create').length;
  const update = plan.filter((p) => p.action === 'update').length;
  const skip = plan.filter((p) => p.action === 'skip').length;
  const dup = plan.filter((p) => p.titleWarnings.length > 0).length;
  return `создать ${create}, обновить ${update}, пропустить ${skip}${dup ? `, предупреждений по title: ${dup}` : ''}`;
}