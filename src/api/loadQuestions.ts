import { QUESTIONS as STATIC_QUESTIONS } from '../data/questions';
import type { Question } from '../types';

export type QuestionsSource = 'api' | 'static';

function resolveApiBase(): string | null {
  const env = import.meta.env.VITE_API_URL?.trim();
  if (import.meta.env.DEV) {
    if (!env || env === 'http://localhost:3000') return '/api';
    return env.replace(/\/$/, '');
  }
  if (!env) return null;
  return env.replace(/\/$/, '');
}

export async function loadQuestions(): Promise<{ items: Question[]; source: QuestionsSource }> {
  const base = resolveApiBase();
  if (base) {
    try {
      const res = await fetch(`${base}/questions`);
      if (res.ok) {
        const raw = (await res.json()) as Array<Question & { createdAt?: string }>;
        // API уже отдаёт createdAt ASC — сохраняем поля и этот порядок.
        const items: Question[] = raw.map((q) => ({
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
        return { items, source: 'api' };
      }
    } catch {
      /* fallback */
    }
  }
  return { items: STATIC_QUESTIONS, source: 'static' };
}