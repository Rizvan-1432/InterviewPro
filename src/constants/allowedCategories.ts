import { CATEGORY_ORDER, type StudyCategoryId } from './categories';
import { CATEGORY_SUBCATEGORIES } from './categorySubcategories';
import { FRAMEWORK_SUBCATEGORY_ORDER } from './frameworkSubcategories';

export const ALLOWED_CATEGORIES = CATEGORY_ORDER;
export const ALLOWED_DIFFICULTIES = ['junior', 'middle', 'senior'] as const;

export type AllowedDifficulty = (typeof ALLOWED_DIFFICULTIES)[number];

export function isAllowedCategory(value: string): value is StudyCategoryId {
  return (ALLOWED_CATEGORIES as readonly string[]).includes(value);
}

export function isAllowedDifficulty(value: string): value is AllowedDifficulty {
  return (ALLOWED_DIFFICULTIES as readonly string[]).includes(value);
}

export function isAllowedSubcategory(category: string, subcategory: string): boolean {
  if (!isAllowedCategory(category)) return false;
  return CATEGORY_SUBCATEGORIES[category].some((item) => item.id === subcategory);
}

export function isAllowedFramework(framework: string): boolean {
  return (FRAMEWORK_SUBCATEGORY_ORDER as readonly string[]).includes(framework);
}
