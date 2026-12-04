const RU_TO_LAT: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

/** Латиница + цифры + дефис — как требует API (`^[a-z0-9][a-z0-9-]{1,80}$`). */
export function slugifyPart(s: string, max = 32): string {
  const mapped = [...s.toLowerCase()]
    .map((ch) => {
      if (RU_TO_LAT[ch] !== undefined) return RU_TO_LAT[ch];
      if (/[a-z0-9]/.test(ch)) return ch;
      return '-';
    })
    .join('');
  return mapped
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, max);
}

function shortSuffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 4)}`;
}

/**
 * Id из категории / подкатегории / заголовка + короткий уникальный хвост,
 * чтобы русские заголовки и пустой title не сталкивались с `…-question`.
 */
export function suggestQuestionId(category: string, subcategory: string, title: string): string {
  const sub = slugifyPart(subcategory || 'general', 20) || 'general';
  const tail = slugifyPart(title, 24) || 'q';
  const prefix = slugifyPart(category, 8) || 'q';
  const base = `${prefix}-${sub}-${tail}`.replace(/--+/g, '-').slice(0, 64);
  const withSuffix = `${base.replace(/^-|-$/g, '') || 'q'}-${shortSuffix()}`;
  return withSuffix.slice(0, 80);
}

/** Если id занят — добавляет -2, -3… или короткий суффикс. */
export function ensureUniqueQuestionId(candidate: string, existingIds: Iterable<string>): string {
  const taken = new Set([...existingIds].map((id) => id.toLowerCase()));
  let base = slugifyPart(candidate.replace(/_/g, '-'), 72) || `q-${shortSuffix()}`;
  if (!/^[a-z0-9]/.test(base)) base = `q-${base}`;
  base = base.slice(0, 72);

  if (!taken.has(base.toLowerCase())) return base;

  for (let n = 2; n < 1000; n++) {
    const suffix = `-${n}`;
    const next = `${base.slice(0, 80 - suffix.length)}${suffix}`;
    if (!taken.has(next.toLowerCase())) return next;
  }
  const fallback = `${base.slice(0, 70)}-${shortSuffix()}`;
  return fallback.slice(0, 80);
}
