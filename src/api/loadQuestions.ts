import { QUESTIONS as STATIC_QUESTIONS } from '../data/questions';
import { readQuestionsCache, writeQuestionsCache } from '../lib/questionsCache';
import type { Question } from '../types';

export type QuestionsSource = 'api' | 'static';

export type LoadQuestionsResult = {
  items: Question[];
  source: QuestionsSource;
  syncedAt?: number;
  fromCache?: boolean;
  networkError?: boolean;
};

function resolveApiBase(): string | null {
  const env = import.meta.env.VITE_API_URL?.trim();
  if (import.meta.env.DEV) {
    if (!env || env === 'http://localhost:3000') return '/api';
    return env.replace(/\/$/, '');
  }
  if (!env) return null;
  return env.replace(/\/$/, '');
}

function mapApiQuestions(raw: Array<Question & { createdAt?: string }>): Question[] {
  return raw.map((q) => ({
    id: q.id,
    category: q.category,
    subcategory: q.subcategory,
    framework: q.framework,
    difficulty: q.difficulty,
    title: q.title,
    answer: q.answer,
    tags: Array.isArray(q.tags) ? q.tags : [],
    createdAt: q.createdAt,
  }));
}

function fromCacheFallback(): LoadQuestionsResult | null {
  const cached = readQuestionsCache();
  if (!cached) return null;
  return {
    items: cached.questions,
    source: 'api',
    syncedAt: cached.syncedAt,
    fromCache: true,
    networkError: true,
  };
}

export async function loadQuestions(): Promise<LoadQuestionsResult> {
  const base = resolveApiBase();
  if (base) {
    try {
      const res = await fetch(`${base}/questions`);
      if (res.ok) {
        const raw = (await res.json()) as Array<Question & { createdAt?: string }>;
        const items = mapApiQuestions(raw);
        const syncedAt = Date.now();
        writeQuestionsCache(items, syncedAt);
        return { items, source: 'api', syncedAt };
      }
    } catch {
      /* fallback */
    }
    const cached = fromCacheFallback();
    if (cached) return cached;
    return { items: STATIC_QUESTIONS, source: 'static', networkError: true };
  }
  return { items: STATIC_QUESTIONS, source: 'static' };
}