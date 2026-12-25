const TOKEN_KEY = 'it-interview.auth-token';

export function loadAuthToken(): string | null {
  try {
    const t = localStorage.getItem(TOKEN_KEY)?.trim();
    return t || null;
  } catch {
    return null;
  }
}

export function saveAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token.trim());
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}