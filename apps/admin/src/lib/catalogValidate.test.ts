import { describe, expect, it } from 'vitest';
import { validateCatalogRows } from './catalogValidate';
import type { QuestionRow } from '../api';

const base = (over: Partial<QuestionRow> = {}): QuestionRow => ({
  id: 'q1',
  category: 'frontend',
  subcategory: 'javascript',
  difficulty: 'senior',
  title: 'Вопрос',
  answer: 'Ответ',
  tags: [],
  ...over,
});

describe('validateCatalogRows', () => {
  it('rejects unknown categories', () => {
    const issues = validateCatalogRows([base({ category: 'mobile' })]);
    expect(issues.some((i) => i.message.includes('не входит'))).toBe(true);
  });

  it('rejects subcategory from another category', () => {
    const issues = validateCatalogRows([base({ category: 'backend', subcategory: 'javascript' })]);
    expect(issues.some((i) => i.message.includes('не принадлежит'))).toBe(true);
  });

  it('accepts a valid senior row', () => {
    expect(validateCatalogRows([base()])).toEqual([]);
  });
});
