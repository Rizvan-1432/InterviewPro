import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchMe,
  isAccountsApiAvailable,
  loginAccount,
  registerAccount,
  type AuthUser,
} from '../lib/authApi';
import { clearAuthToken, loadAuthToken, saveAuthToken } from '../lib/authStorage';

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  apiAvailable: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (email: string, password: string, displayName?: string) => Promise<AuthUser>;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readOauthHashToken(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  return new URLSearchParams(hash).get('oauth_token');
}

function initialAuthLoading(): boolean {
  if (!isAccountsApiAvailable()) return false;
  return Boolean(loadAuthToken() || readOauthHashToken());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(initialAuthLoading);
  const apiAvailable = isAccountsApiAvailable();

  useEffect(() => {
    if (!apiAvailable) return;
    const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const hashParams = new URLSearchParams(hash);
    const oauthToken = hashParams.get('oauth_token');
    if (oauthToken) {
      saveAuthToken(oauthToken);
      hashParams.delete('oauth_token');
      const nextHash = hashParams.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash ? `#${nextHash}` : ''}`);
    }
    const token = loadAuthToken();
    if (!token) return;
    void fetchMe()
      .then((me) => setUser(me))
      .catch(() => {
        clearAuthToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [apiAvailable]);

  const login = useCallback(async (email: string, password: string) => {
    const session = await loginAccount(email, password);
    saveAuthToken(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  const register = useCallback(async (email: string, password: string, displayName?: string) => {
    const session = await registerAccount(email, password, displayName);
    saveAuthToken(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, apiAvailable, login, register, logout, setUser }),
    [apiAvailable, loading, login, logout, register, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}