import type { FrameworkId } from '../constants/frameworkSubcategories';
import { subcategoryLabel } from '../constants/categorySubcategories';
import { FRAMEWORK_LABELS } from '../constants/frameworkSubcategories';
import { CATEGORY_LABELS, type CategoryId } from '../types';
import type { StudyDeckScope } from '../types/studyLaunch';

export function formatTopicPracticeTitle(scope: StudyDeckScope): string {
  const parent = CATEGORY_LABELS[scope.category];
  if (scope.framework) {
    return FRAMEWORK_LABELS[scope.framework];
  }
  if (scope.subcategory) {
    return subcategoryLabel(scope.category, scope.subcategory) ?? scope.subcategory;
  }
  return parent;
}

export function topicPracticeSubtitle(scope: StudyDeckScope): string {
  if (scope.framework) {
    return `${CATEGORY_LABELS[scope.category]} · Фреймворки`;
  }
  if (scope.subcategory) {
    return CATEGORY_LABELS[scope.category];
  }
  return 'Все подтемы направления';
}

export function buildScopeFromCategory(
  category: Exclude<CategoryId, 'all'>,
  subcategory?: string | null,
  framework?: FrameworkId | null,
): StudyDeckScope {
  return {
    category,
    subcategory: subcategory ?? null,
    framework: framework ?? null,
  };
}