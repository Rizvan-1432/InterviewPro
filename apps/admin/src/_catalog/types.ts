import type { FrameworkId } from './constants/frameworkSubcategories';
import type { FrontendSubcategoryId } from './constants/frontendSubcategories';

export type Difficulty = 'junior' | 'middle' | 'senior';

export type CategoryId =
  | 'all'
  | 'basics'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'networks'
  | 'devops'
  | 'vibe_coder'
  | 'security'
  | 'algorithms'
  | 'system_design';

export type Question = {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  /** Ключ подкатегории из CATEGORY_SUBCATEGORIES[category] */
  subcategory?: FrontendSubcategoryId | string;
  /** Для subcategory: frameworks */
  framework?: FrameworkId;
  difficulty: Difficulty;
  title: string;
  answer: string;
  tags: string[];
  /** Порядок добавления из API (ISO). */
  createdAt?: string;
};

export const CATEGORY_LABELS: Record<Exclude<CategoryId, 'all'>, string> = {
  basics: 'Основы IT',
  frontend: 'Frontend',
  backend: 'Backend',
  databases: 'Базы данных',
  networks: 'Сети',
  devops: 'DevOps',
  vibe_coder: 'Vibe Coder',
  security: 'Безопасность',
  algorithms: 'Алгоритмы',
  system_design: 'System Design',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  junior: 'Junior',
  middle: 'Middle',
  senior: 'Senior',
};

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  junior: 0,
  middle: 1,
  senior: 2,
};