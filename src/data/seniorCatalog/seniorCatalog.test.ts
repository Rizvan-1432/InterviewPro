import { describe, expect, it } from 'vitest';
import { CATEGORY_ORDER } from '../../constants/categories';
import { isAllowedCategory, isAllowedSubcategory } from '../../constants/allowedCategories';
import { SENIOR_CATALOG_QUESTIONS } from './index';

describe('senior catalog pack', () => {
  it('contains only senior questions in existing categories', () => {
    expect(SENIOR_CATALOG_QUESTIONS.length).toBeGreaterThanOrEqual(20);
    for (const q of SENIOR_CATALOG_QUESTIONS) {
      expect(q.difficulty).toBe('senior');
      expect(isAllowedCategory(q.category)).toBe(true);
      if (q.subcategory) expect(isAllowedSubcategory(q.category, q.subcategory)).toBe(true);
    }
    for (const category of CATEGORY_ORDER) {
      expect(SENIOR_CATALOG_QUESTIONS.some((q) => q.category === category)).toBe(true);
    }
  });
});
