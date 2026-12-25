import type { Question } from '../types';

const CACHE_KEY = 'it-interview.questions.cache';
const CACHE_VERSION = 1;

type QuestionsCachePayload = {
  v: typeof CACHE_VERSION;
  syncedAt: number;
  questions: Question[];
};

export function readQuestionsCache(): QuestionsCachePayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as QuestionsCachePayload;
    if (data.v !== CACHE_VERSION || !Array.isArray(data.questions)) return null;
    if (typeof data.syncedAt !== 'number') return null;
    return data;
  } catch {
    return null;
  }
}

export function writeQuestionsCache(questions: Question[], syncedAt = Date.now()) {
  const payload: QuestionsCachePayload = {
    v: CACHE_VERSION,
    syncedAt,
    questions,
  };
  localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
}

export function clearQuestionsCache() {
  localStorage.removeItem(CACHE_KEY);
}