import type { QuestionRow } from '../api';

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
  if (!id || !category || !difficulty || !title || !answer) {
    throw new Error(`Вопрос #${index + 1} (${id || 'без id'}): нужны id, category, difficulty, title, answer`);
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