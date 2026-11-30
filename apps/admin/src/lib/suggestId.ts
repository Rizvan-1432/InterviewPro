export function suggestQuestionId(category: string, subcategory: string, title: string): string {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

  const sub = subcategory ? slug(subcategory) : 'general';
  const tail = slug(title).slice(0, 24) || 'question';
  const prefix = category.slice(0, 4) || 'q';
  return `${prefix}-${sub}-${tail}`.replace(/--+/g, '-');
}