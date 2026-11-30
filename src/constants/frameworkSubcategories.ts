/**
 * Подтемы внутри Frontend → Фреймворки.
 * Порядок: UI-библиотеки, затем meta-frameworks.
 */
export const FRAMEWORK_SUBCATEGORY_ORDER = [
  'react',
  'vue',
  'angular',
  'svelte',
  'solid',
  'preact',
  'qwik',
  'lit',
  'alpine',
  'ember',
  'nextjs',
  'nuxt',
  'remix',
  'gatsby',
  'astro',
  'sveltekit',
] as const;

export type FrameworkId = (typeof FRAMEWORK_SUBCATEGORY_ORDER)[number];

export const FRAMEWORK_LABELS: Record<FrameworkId, string> = {
  react: 'React',
  vue: 'Vue',
  angular: 'Angular',
  svelte: 'Svelte',
  solid: 'Solid',
  preact: 'Preact',
  qwik: 'Qwik',
  lit: 'Lit',
  alpine: 'Alpine.js',
  ember: 'Ember.js',
  nextjs: 'Next.js',
  nuxt: 'Nuxt',
  remix: 'Remix',
  gatsby: 'Gatsby',
  astro: 'Astro',
  sveltekit: 'SvelteKit',
};

export const FRAMEWORK_SHORT: Record<FrameworkId, string> = {
  react: 'Re',
  vue: 'Vu',
  angular: 'Ng',
  svelte: 'Sv',
  solid: 'So',
  preact: 'Pr',
  qwik: 'Qw',
  lit: 'Li',
  alpine: 'Al',
  ember: 'Em',
  nextjs: 'Nx',
  nuxt: 'Nu',
  remix: 'Rx',
  gatsby: 'Ga',
  astro: 'As',
  sveltekit: 'Sk',
};