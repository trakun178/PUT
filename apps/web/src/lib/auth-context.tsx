'use client';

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
  api,
  apiLogin,
  apiRefresh,
  apiRegister,
  setAccessToken as setClientToken,
  type AuthUser,
} from './auth-api';

type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    email: string;
    password: string;
    displayName?: string;
    locale?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  // Восстановление сессии через httpOnly refresh-cookie при загрузке (ТЗ §5).
  useEffect(() => {
    apiRefresh()
      .then((payload) => {
        setUser(payload.user);
        setAccessToken(payload.accessToken);
        setStatus('authed');
      })
      .catch(() => setStatus('guest'));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const payload = await apiLogin({ email, password });
    setUser(payload.user);
    setAccessToken(payload.accessToken);
    setStatus('authed');
  }, []);

  const signUp = useCallback(
    async (input: { email: string; password: string; displayName?: string; locale?: string }) => {
      const payload = await apiRegister(input);
      setUser(payload.user);
      setAccessToken(payload.accessToken);
      setStatus('authed');
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Сервер мог уже отозвать сессию (истёк токен, сеть) — выход всё равно завершаем:
      // локальное состояние очищается, refresh-cookie протухает сам (ТЗ §5).
    } finally {
      setClientToken(null);
      setUser(null);
      setAccessToken(null);
      setStatus('guest');
    }
  }, []);

  const value = useMemo(
    () => ({ user, accessToken, status, signIn, signUp, signOut }),
    [user, accessToken, status, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
