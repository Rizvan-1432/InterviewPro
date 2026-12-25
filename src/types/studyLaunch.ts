import type { FrameworkId } from '../constants/frameworkSubcategories';
import type { CategoryId } from '../types';
import type { StudyModeId } from './progress';

export type StudyDeckScope = {
  category: Exclude<CategoryId, 'all'>;
  subcategory?: string | null;
  framework?: FrameworkId | null;
};

export type StudyLaunchConfig =
  | { kind: 'mode'; mode: StudyModeId }
  | { kind: 'topic'; scope: StudyDeckScope; title: string };