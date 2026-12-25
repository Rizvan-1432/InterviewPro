import type { QuestionRow } from '../api';

const CSV_HEADERS = [
  'id',
  'category',
  'subcategory',
  'framework',
  'difficulty',
  'title',
  'answer',
  'tags',
] as const;

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function questionsToCsv(rows: QuestionRow[]): string {
  const lines = [CSV_HEADERS.join(',')];
  for (const row of rows) {
    const tags = row.tags.join('|');
    const cells = [
      row.id,
      row.category,
      row.subcategory ?? '',
      row.framework ?? '',
      row.difficulty,
      row.title,
      row.answer,
      tags,
    ].map((c) => escapeCsvCell(c));
    lines.push(cells.join(','));
  }
  return `${lines.join('\n')}\n`;
}

/** Простой CSV-парсер (кавычки, запятые). Первая строка — заголовки. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === ',') {
      row.push(cell);
      cell = '';
      continue;
    }
    if (ch === '\n' || (ch === '\r' && next === '\n')) {
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
      if (ch === '\r') i += 1;
      continue;
    }
    if (ch === '\r') {
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
      continue;
    }
    cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

function headerIndex(headers: string[], name: string): number {
  const norm = name.toLowerCase();
  return headers.findIndex((h) => h.trim().toLowerCase() === norm);
}

export function parseCatalogCsv(text: string): QuestionRow[] {
  const table = parseCsv(text.trim());
  if (table.length < 2) {
    throw new Error('CSV пуст или содержит только заголовок');
  }
  const headers = table[0].map((h) => h.trim());
  const idx = {
    id: headerIndex(headers, 'id'),
    category: headerIndex(headers, 'category'),
    difficulty: headerIndex(headers, 'difficulty'),
    title: headerIndex(headers, 'title'),
    answer: headerIndex(headers, 'answer'),
    subcategory: headerIndex(headers, 'subcategory'),
    framework: headerIndex(headers, 'framework'),
    tags: headerIndex(headers, 'tags'),
  };
  if (idx.category < 0 || idx.difficulty < 0 || idx.title < 0 || idx.answer < 0) {
    throw new Error('Нужны колонки: category, difficulty, title, answer (и опционально id, subcategory, framework, tags)');
  }
  const out: QuestionRow[] = [];
  for (let r = 1; r < table.length; r += 1) {
    const cells = table[r];
    const pick = (i: number) => (i >= 0 ? String(cells[i] ?? '').trim() : '');
    const title = pick(idx.title);
    const answer = pick(idx.answer);
    if (!title || !answer) continue;
    const tagsRaw = pick(idx.tags);
    const tags = tagsRaw ? tagsRaw.split(/[|;]/).map((t) => t.trim()).filter(Boolean) : [];
    out.push({
      id: pick(idx.id),
      category: pick(idx.category),
      subcategory: pick(idx.subcategory) || undefined,
      framework: pick(idx.framework) || undefined,
      difficulty: pick(idx.difficulty),
      title,
      answer,
      tags,
    });
  }
  if (out.length === 0) throw new Error('В CSV нет валидных строк');
  return out;
}