/** Варианты DATABASE_URL для Render Postgres (internal short host → external + ssl). */

const RENDER_PG_REGIONS = ['frankfurt', 'oregon', 'ohio', 'virginia', 'singapore'];

export function candidateDatabaseUrls(raw) {
  const out = new Set();
  const base = raw.trim();
  if (!base) return [];

  out.add(base);

  try {
    const u = new URL(base.replace(/^postgres:\/\//, 'postgresql://'));
    const regions = [
      process.env.RENDER_REGION,
      process.env.RENDER_PG_REGION,
      ...RENDER_PG_REGIONS,
    ].filter(Boolean);
    const uniqueRegions = [...new Set(regions)];

    if (u.hostname.startsWith('dpg-') && !u.hostname.includes('.')) {
      for (const region of uniqueRegions) {
        const ext = new URL(u.toString());
        ext.hostname = `${u.hostname}.${region}-postgres.render.com`;
        ext.searchParams.set('sslmode', 'require');
        out.add(ext.toString());
      }
    }

    if (u.hostname.includes('render.com') && !u.searchParams.has('sslmode')) {
      const withSsl = new URL(u.toString());
      withSsl.searchParams.set('sslmode', 'require');
      out.add(withSsl.toString());
    }
  } catch {
    /* оставляем только base */
  }

  return [...out];
}

export function maskDatabaseUrl(url) {
  try {
    const u = new URL(url.replace(/^postgres:\/\//, 'postgresql://'));
    if (u.password) u.password = '***';
    return u.toString();
  } catch {
    return '(invalid url)';
  }
}