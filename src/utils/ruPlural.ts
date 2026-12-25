/** Русские формы: 1 / 2–4 / 5+ с учётом 11–14. */
export function ruPlural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(n)) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function ruCount(n: number, one: string, few: string, many: string): string {
  return `${n} ${ruPlural(n, one, few, many)}`;
}

export const RU_NOUNS = {
  question: ['вопрос', 'вопроса', 'вопросов'] as const,
  card: ['карточка', 'карточки', 'карточек'] as const,
  grade: ['оценка', 'оценки', 'оценок'] as const,
  entry: ['запись', 'записи', 'записей'] as const,
  category: ['категория', 'категории', 'категорий'] as const,
  subtopic: ['подтема', 'подтемы', 'подтем'] as const,
  neu: ['новый', 'новых', 'новых'] as const,
};

export function ruQuestions(n: number): string {
  return ruCount(n, ...RU_NOUNS.question);
}

export function ruCards(n: number): string {
  return ruCount(n, ...RU_NOUNS.card);
}

export function ruGrades(n: number): string {
  return ruCount(n, ...RU_NOUNS.grade);
}

export function ruEntries(n: number): string {
  return ruCount(n, ...RU_NOUNS.entry);
}
