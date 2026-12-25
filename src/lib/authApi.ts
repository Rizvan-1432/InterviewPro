import { localizeApiErrorMessage } from './apiErrorMessages';
import { resolveApiBase } from './apiBase';
import { apiFetch } from './apiFetch';
import { loadAuthToken } from './authStorage';
import type { ProgressBackupV1 } from './progressBackup';
import type { AnswerCheckResult } from './answerCheck';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export type SyncProgressResponse = {
  payload: ProgressBackupV1 | null;
  updatedAt: string | null;
};

function accountsDisabledMessage(): string {
  return 'На этом хосте не настроен API (VITE_API_URL). Аккаунты доступны при подключении к серверу.';
}

async function parseApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    const msg = body.message;
    if (Array.isArray(msg)) return localizeApiErrorMessage(msg.join(', '));
    if (msg) return localizeApiErrorMessage(msg);
  } catch {
    /* ignore */
  }
  return localizeApiErrorMessage(res.statusText || `HTTP ${res.status}`);
}

async function authFetch(path: string, init?: RequestInit): Promise<Response> {
  const base = resolveApiBase();
  if (!base) throw new Error(accountsDisabledMessage());
  const token = loadAuthToken();
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);
  try {
    return await apiFetch(`${base}${path}`, { ...init, headers });
  } catch {
    throw new Error('Не удалось связаться с API. Проверьте интернет и URL API.');
  }
}

export async function registerAccount(
  email: string,
  password: string,
  displayName?: string,
): Promise<AuthSession> {
  const res = await authFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName }),
  });
  if (!res.ok) throw new Error(await parseApiError(res));
  return res.json() as Promise<AuthSession>;
}

export async function loginAccount(email: string, password: string): Promise<AuthSession> {
  const res = await authFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await parseApiError(res));
  return res.json() as Promise<AuthSession>;
}

export async function fetchMe(): Promise<AuthUser> {
  const res = await authFetch('/auth/me');
  if (!res.ok) throw new Error(await parseApiError(res));
  return res.json() as Promise<AuthUser>;
}

export async function fetchRemoteProgress(): Promise<SyncProgressResponse> {
  const res = await authFetch('/sync/progress');
  if (!res.ok) throw new Error(await parseApiError(res));
  return res.json() as Promise<SyncProgressResponse>;
}

export async function pushRemoteProgress(backup: ProgressBackupV1): Promise<SyncProgressResponse> {
  const res = await authFetch('/sync/progress', {
    method: 'PUT',
    body: JSON.stringify({ payload: backup }),
  });
  if (!res.ok) throw new Error(await parseApiError(res));
  return res.json() as Promise<SyncProgressResponse>;
}

export function isAccountsApiAvailable(): boolean {
  return resolveApiBase() != null;
}

export type OAuthProviders = {
  google: boolean;
  github: boolean;
};

export async function fetchOAuthProviders(): Promise<OAuthProviders> {
  const base = resolveApiBase();
  if (!base) return { google: false, github: false };
  try {
    const res = await apiFetch(`${base}/auth/providers`);
    if (!res.ok) return { google: false, github: false };
    const data = (await res.json()) as Partial<OAuthProviders>;
    return { google: Boolean(data.google), github: Boolean(data.github) };
  } catch {
    return { google: false, github: false };
  }
}

export function oauthStartUrl(provider: 'google' | 'github'): string | null {
  const base = resolveApiBase();
  if (!base) return null;
  const redirect = `${window.location.origin}${window.location.pathname}`;
  return `${base}/auth/${provider}?redirect=${encodeURIComponent(redirect)}`;
}

export async function evaluateAnswerRemote(payload: {
  question: string;
  reference: string;
  draft: string;
}): Promise<AnswerCheckResult | null> {
  const base = resolveApiBase();
  if (!base) return null;
  try {
    const res = await apiFetch(`${base}/evaluate-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      timeoutMs: 20000,
      retries: 0,
    });
    if (!res.ok) return null;
    return (await res.json()) as AnswerCheckResult;
  } catch {
    return null;
  }
}