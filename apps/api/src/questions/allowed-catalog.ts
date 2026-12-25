export const ALLOWED_CATEGORIES = [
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
] as const;

export const ALLOWED_DIFFICULTIES = ['junior', 'middle', 'senior'] as const;

export type AllowedCategory = (typeof ALLOWED_CATEGORIES)[number];
export type AllowedDifficulty = (typeof ALLOWED_DIFFICULTIES)[number];
