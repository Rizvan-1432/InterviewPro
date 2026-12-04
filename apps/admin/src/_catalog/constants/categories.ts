import type { CategoryId } from '../types';

/** Порядок категорий: от простых тем к сложным. */
export const CATEGORY_ORDER = [
  'basics',
  'frontend',
  'backend',
  'databases',
  'networks',
  'devops',
  'vibe_coder',
  'security',
  'algorithms',
  'system_design',
] as const satisfies readonly Exclude<CategoryId, 'all'>[];

export type StudyCategoryId = (typeof CATEGORY_ORDER)[number];

export const CATEGORY_SHORT: Record<StudyCategoryId, string> = {
  basics: 'IT',
  frontend: 'FE',
  backend: 'BE',
  databases: 'DB',
  networks: 'NW',
  devops: 'DO',
  vibe_coder: 'VC',
  security: 'SC',
  algorithms: 'AL',
  system_design: 'SD',
};

export const CATEGORY_GROUP: Record<StudyCategoryId, 'start' | 'core' | 'advanced'> = {
  basics: 'start',
  frontend: 'start',
  backend: 'core',
  databases: 'core',
  networks: 'core',
  devops: 'core',
  vibe_coder: 'advanced',
  security: 'advanced',
  algorithms: 'advanced',
  system_design: 'advanced',
};

export const CATEGORY_GROUP_LABEL: Record<'start' | 'core' | 'advanced', string> = {
  start: 'Старт',
  core: 'База',
  advanced: 'Углубление',
};

export function categoryIdsOrdered(): StudyCategoryId[] {
  return [...CATEGORY_ORDER];
}