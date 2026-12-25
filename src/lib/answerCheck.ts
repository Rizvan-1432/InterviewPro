export type AnswerCheckResult = {
  score: number;
  covered: string[];
  missed: string[];
  followUp: string;
  source: 'local' | 'ai';
};

const STOP = new Set([
  'это', 'как', 'что', 'для', 'или', 'при', 'если', 'также', 'только', 'нужно', 'можно',
  'есть', 'быть', 'этот', 'эта', 'эти', 'того', 'чтобы', 'после', 'перед', 'через',
  'the', 'and', 'for', 'with', 'that', 'from', 'this',
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[`"'«»]/g, ' ')
    .replace(/[^\p{L}\p{N}\s+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(text: string): string[] {
  return normalize(text)
    .split(' ')
    .map((t) => t.trim())
    .filter((t) => t.length >= 4 && !STOP.has(t));
}

export function extractKeyPoints(reference: string): string[] {
  const chunks = reference
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.replace(/```[\s\S]*?```/g, ' ').trim())
    .filter((part) => part.length >= 18);
  const unique: string[] = [];
  for (const chunk of chunks) {
    const clipped = chunk.length > 140 ? `${chunk.slice(0, 137)}…` : chunk;
    if (!unique.some((item) => item === clipped)) unique.push(clipped);
  }
  if (unique.length > 0) return unique.slice(0, 6);
  const fallback = tokens(reference).slice(0, 5);
  return fallback.length ? fallback : ['ключевые тезисы эталона'];
}

function coversPoint(draft: string, point: string): boolean {
  const draftTokens = new Set(tokens(draft));
  const pointTokens = tokens(point);
  if (pointTokens.length === 0) {
    return normalize(draft).includes(normalize(point).slice(0, 24));
  }
  const hits = pointTokens.filter((token) => draftTokens.has(token)).length;
  return hits / pointTokens.length >= 0.34 || hits >= 2;
}

export function checkAnswerLocally(draft: string, reference: string, questionTitle: string): AnswerCheckResult {
  const points = extractKeyPoints(reference);
  const covered: string[] = [];
  const missed: string[] = [];
  for (const point of points) {
    if (coversPoint(draft, point)) covered.push(point);
    else missed.push(point);
  }
  const score = points.length ? Math.round((covered.length / points.length) * 100) : 0;
  const followUp = missed[0]
    ? `Уточните, пожалуйста: как вы раскроете пункт «${missed[0].replace(/…$/, '')}»?`
    : `Хорошо. А как бы вы применили это на практике в вопросе «${questionTitle.slice(0, 80)}»?`;
  return { score, covered, missed, followUp, source: 'local' };
}

export function isAnswerCheckResult(value: unknown): value is AnswerCheckResult {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<AnswerCheckResult>;
  return (
    typeof row.score === 'number' &&
    Array.isArray(row.covered) &&
    Array.isArray(row.missed) &&
    typeof row.followUp === 'string'
  );
}
