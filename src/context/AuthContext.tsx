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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const apiAvailable = isAccountsApiAvailable();

  useEffect(() => {
    if (!apiAvailable) {
      setLoading(false);
      return;
    }
    const token = loadAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }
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