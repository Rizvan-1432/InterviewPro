/** Подтемы внутри Frontend — от разметки к фреймворкам. */
export const FRONTEND_SUBCATEGORY_ORDER = [
  'html',
  'css',
  'flexbox',
  'grid',
  'sass',
  'tailwind',
  'responsive',
  'animations',
  'javascript',
  'typescript',
  'frameworks',
  'browser',
  'accessibility',
  'performance',
  'testing',
  'tooling',
] as const;

export type FrontendSubcategoryId = (typeof FRONTEND_SUBCATEGORY_ORDER)[number];

export const FRONTEND_SUBCATEGORY_LABELS: Record<FrontendSubcategoryId, string> = {
  html: 'HTML',
  css: 'CSS основы',
  flexbox: 'Flexbox',
  grid: 'CSS Grid',
  sass: 'Sass / SCSS',
  tailwind: 'Tailwind CSS',
  responsive: 'Адаптивная вёрстка',
  animations: 'Анимации CSS',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  frameworks: 'Фреймворки',
  browser: 'Браузер и API',
  accessibility: 'Доступность (a11y)',
  performance: 'Производительность',
  testing: 'Тестирование',
  tooling: 'Сборка и инструменты',
};

export const FRONTEND_SUBCATEGORY_SHORT: Record<FrontendSubcategoryId, string> = {
  html: 'HTML',
  css: 'CSS',
  flexbox: 'Fx',
  grid: 'Gr',
  sass: 'Sa',
  tailwind: 'Tw',
  responsive: 'RWD',
  animations: 'An',
  javascript: 'JS',
  typescript: 'TS',
  frameworks: 'FW',
  browser: 'DOM',
  accessibility: 'A11',
  performance: 'Perf',
  testing: 'Tst',
  tooling: 'Tool',
};