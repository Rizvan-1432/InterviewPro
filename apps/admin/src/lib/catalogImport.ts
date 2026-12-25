import type { QuestionRow } from '../api';
import { parseCatalogCsv } from './catalogCsv';
import { formatValidationIssues, validateCatalogRows } from './catalogValidate';
import { ensureUniqueQuestionId, suggestQuestionId } from './suggestId';

export type CatalogImportPayload = {
  app?: string;
  version?: number;
  label?: string;
  questions: unknown;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function normalizeRow(raw: unknown, index: number): QuestionRow {
  if (!isRecord(raw)) {
    throw new Error(`Вопрос #${index + 1}: ожидается объект`);
  }
  const id = String(raw.id ?? '').trim();
  const category = String(raw.category ?? '').trim();
  const difficulty = String(raw.difficulty ?? '').trim();
  const title = String(raw.title ?? '').trim();
  const answer = String(raw.answer ?? '').trim();
  if (!category || !difficulty || !title || !answer) {
    throw new Error(`Вопрос #${index + 1} (${id || 'без id'}): нужны category, difficulty, title, answer`);
  }
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];
  const subcategory = raw.subcategory != null ? String(raw.subcategory).trim() : undefined;
  const framework = raw.framework != null ? String(raw.framework).trim() : undefined;
  return {
    id,
    category,
    difficulty,
    title,
    answer,
    tags,
    subcategory: subcategory || undefined,
    framework: framework || undefined,
  };
}

export function parseCatalogImportJson(text: string): QuestionRow[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new Error('Некорректный JSON');
  }
  if (Array.isArray(parsed)) {
    return parsed.map((item, i) => normalizeRow(item, i));
  }
  if (isRecord(parsed) && Array.isArray(parsed.questions)) {
    return (parsed.questions as unknown[]).map((item, i) => normalizeRow(item, i));
  }
  throw new Error('Ожидается массив вопросов или объект { "questions": [...] }');
}

function finalizeImportRows(rows: QuestionRow[]): QuestionRow[] {
  const ids = new Set<string>();
  return rows.map((raw, index) => {
    let row = { ...raw, tags: [...raw.tags] };
    if (!row.id.trim()) {
      row.id = suggestQuestionId(row.category, row.subcategory ?? '', row.title);
    }
    row.id = ensureUniqueQuestionId(row.id, ids);
    ids.add(row.id.toLowerCase());
    if (!row.category || !row.difficulty || !row.title || !row.answer) {
      throw new Error(`Вопрос #${index + 1}: нужны category, difficulty, title, answer`);
    }
    return row;
  });
}

export function assertCatalogRowsValid(rows: QuestionRow[]): void {
  const issues = validateCatalogRows(rows);
  if (issues.length > 0) {
    throw new Error(`Импорт отклонён: вопросы должны быть строго в существующих категориях.\n${formatValidationIssues(issues)}`);
  }
}

export function parseCatalogImportText(text: string, filename?: string): QuestionRow[] {
  const name = filename?.toLowerCase() ?? '';
  const trimmed = text.trim();
  const rows =
    name.endsWith('.csv') || (!trimmed.startsWith('{') && !trimmed.startsWith('['))
      ? finalizeImportRows(parseCatalogCsv(text))
      : finalizeImportRows(parseCatalogImportJson(text));
  assertCatalogRowsValid(rows);
  return rows;
}