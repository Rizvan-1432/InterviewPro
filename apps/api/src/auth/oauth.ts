import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export type OAuthProvider = 'google' | 'github';

export type OAuthProfile = {
  provider: OAuthProvider;
  subject: string;
  email: string;
  displayName: string;
};

function secret(): string {
  return process.env.JWT_SECRET?.trim() || 'interviewpro-local-jwt-change-me';
}

export function oauthConfigured(provider: OAuthProvider): boolean {
  if (provider === 'google') {
    return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
  }
  return Boolean(process.env.GITHUB_CLIENT_ID?.trim() && process.env.GITHUB_CLIENT_SECRET?.trim());
}

export function publicApiBase(): string {
  const fromEnv = process.env.PUBLIC_API_URL?.trim() || process.env.RENDER_EXTERNAL_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const port = process.env.PORT ?? '3000';
  return `http://localhost:${port}`;
}

export function allowedFrontendRedirect(raw: string | undefined): string {
  const fallback = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)[0] ?? 'http://localhost:5173';
  if (!raw) return fallback;
  try {
    const url = new URL(raw);
    const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:5174')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (origins.includes(url.origin) || url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return `${url.origin}${url.pathname}`;
    }
  } catch {
    /* ignore */
  }
  return fallback;
}

export function signOAuthState(redirect: string): string {
  const nonce = randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ redirect, nonce }), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function readOAuthState(state: string | undefined): string | null {
  if (!state || !state.includes('.')) return null;
  const [payload, sig] = state.split('.');
  if (!payload || !sig) return null;
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { redirect?: string };
    return parsed.redirect ? allowedFrontendRedirect(parsed.redirect) : null;
  } catch {
    return null;
  }
}

export function googleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    redirect_uri: `${publicApiBase()}/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function githubAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!.trim(),
    redirect_uri: `${publicApiBase()}/auth/github/callback`,
    scope: 'read:user user:email',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

async function postForm(url: string, body: Record<string, string>, headers?: Record<string, string>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      ...headers,
    },
    body: new URLSearchParams(body),
  });
  if (!res.ok) throw new Error(`OAuth token exchange failed (${res.status})`);
  return res.json() as Promise<Record<string, unknown>>;
}

export async function fetchGoogleProfile(code: string): Promise<OAuthProfile> {
  const token = await postForm('https://oauth2.googleapis.com/token', {
    code,
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
    redirect_uri: `${publicApiBase()}/auth/google/callback`,
    grant_type: 'authorization_code',
  });
  const access = String(token.access_token ?? '');
  const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${access}` },
  });
  if (!res.ok) throw new Error('Не удалось получить профиль Google');
  const data = (await res.json()) as { sub?: string; email?: string; name?: string; email_verified?: boolean };
  if (!data.sub || !data.email || data.email_verified === false) {
    throw new Error('Google не вернул подтверждённый email');
  }
  return {
    provider: 'google',
    subject: data.sub,
    email: data.email.toLowerCase(),
    displayName: data.name?.trim() || 'Ученик',
  };
}

export async function fetchGithubProfile(code: string): Promise<OAuthProfile> {
  const token = await postForm(
    'https://github.com/login/oauth/access_token',
    {
      code,
      client_id: process.env.GITHUB_CLIENT_ID!.trim(),
      client_secret: process.env.GITHUB_CLIENT_SECRET!.trim(),
      redirect_uri: `${publicApiBase()}/auth/github/callback`,
    },
    { Accept: 'application/json' },
  );
  const access = String(token.access_token ?? '');
  const userRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${access}`, Accept: 'application/vnd.github+json', 'User-Agent': 'InterviewPro' },
  });
  if (!userRes.ok) throw new Error('Не удалось получить профиль GitHub');
  const user = (await userRes.json()) as { id?: number; login?: string; name?: string; email?: string | null };
  let email = user.email?.toLowerCase() ?? '';
  if (!email) {
    const emailsRes = await fetch('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${access}`, Accept: 'application/vnd.github+json', 'User-Agent': 'InterviewPro' },
    });
    if (emailsRes.ok) {
      const emails = (await emailsRes.json()) as Array<{ email: string; primary?: boolean; verified?: boolean }>;
      email = emails.find((e) => e.primary && e.verified)?.email ?? emails.find((e) => e.verified)?.email ?? '';
    }
  }
  if (!user.id || !email) throw new Error('GitHub не вернул подтверждённый email');
  return {
    provider: 'github',
    subject: String(user.id),
    email: email.toLowerCase(),
    displayName: user.name?.trim() || user.login || 'Ученик',
  };
}
