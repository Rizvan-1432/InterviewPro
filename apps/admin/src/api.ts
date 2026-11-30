export type QuestionRow = {
  id: string;
  category: string;
  subcategory?: string;
  framework?: string;
  difficulty: string;
  title: string;
  answer: string;
  tags: string[];
};

const STORAGE_KEY = 'interviewpro-admin-key';
const STORAGE_URL = 'interviewpro-admin-api-url';

/** В dev по умолчанию прокси Vite → localhost:3000 (см. vite.config.ts). */
export function getApiBase(): string {
  const fromStorage = localStorage.getItem(STORAGE_URL)?.trim();
  // В dev прокси надёжнее прямого :3000 (CORS, mixed content)
  if (fromStorage && !(import.meta.env.DEV && fromStorage === 'http://localhost:3000')) {
    return fromStorage.replace(/\/$/, '');
  }
  if (import.meta.env.DEV) return '/api';
  const fromEnv = import.meta.env.VITE_API_URL?.trim();
  return (fromEnv || 'http://localhost:3000').replace(/\/$/, '');
}

export function setApiBase(url: string) {
  localStorage.setItem(STORAGE_URL, url.replace(/\/$/, ''));
}

export function getAdminKey(): string {
  return localStorage.getItem(STORAGE_KEY) ?? '';
}

export function setAdminKey(key: string) {
  localStorage.setItem(STORAGE_KEY, key.trim());
}

export function getDefaultAdminKey(): string {
  const fromEnv = import.meta.env.VITE_DEFAULT_ADMIN_KEY?.trim();
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? 'change-me-local-admin-key' : '';
}

function networkErrorMessage(): string {
  return [
    'API недоступен (Failed to fetch).',
    '1) Postgres: npm run db:up',
    '2) Таблицы: npm run db:setup',
    '3) API: npm run dev:api',
    'Локально URL можно оставить пустым — используется /api через прокси.',
  ].join('\n');
}

async function request(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (e) {
    if (e instanceof TypeError) {
      throw new Error(networkErrorMessage());
    }
    throw e;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    const msg = body.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (msg) return msg;
  } catch {
    /* not json */
  }
  return res.statusText || `HTTP ${res.status}`;
}

export async function fetchHealth(): Promise<boolean> {
  const res = await request(`${getApiBase()}/health`);
  return res.ok;
}

export async function pingAdmin(): Promise<boolean> {
  const key = getAdminKey().trim();
  if (!key) return false;
  const res = await request(`${getApiBase()}/admin/ping`, {
    headers: { 'x-admin-key': key },
  });
  return res.ok;
}

export async function fetchQuestions(): Promise<QuestionRow[]> {
  const res = await request(`${getApiBase()}/questions`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<QuestionRow[]>;
}

export async function createQuestion(body: QuestionRow): Promise<QuestionRow> {
  const res = await request(`${getApiBase()}/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey().trim() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<QuestionRow>;
}

export async function updateQuestion(id: string, body: Partial<QuestionRow>): Promise<QuestionRow> {
  const res = await request(`${getApiBase()}/questions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey().trim() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<QuestionRow>;
}

export async function deleteQuestion(id: string): Promise<void> {
  const res = await request(`${getApiBase()}/questions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': getAdminKey().trim() },
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export async function deleteQuestions(ids: string[]): Promise<{ deleted: number }> {
  const res = await request(`${getApiBase()}/questions/bulk-delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey().trim() },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<{ deleted: number }>;
}