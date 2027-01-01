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
  apiChangePassword,
  apiConfirmPhoneCode,
  apiLogin,
  apiMe,
  apiRefresh,
  apiRegister,
  apiRequestEmailChange,
  apiRequestEmailVerify,
  apiRequestPhoneVerify,
  apiSetAvatar,
  apiSetCover,
  apiUpdateProfile,
  setAccessToken as setClientToken,
  type ProfileInput,
  type ProfileUser,
} from './auth-api';

type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthContextValue {
  user: ProfileUser | null;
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
  updateProfile: (input: ProfileInput) => Promise<void>;
  uploadAvatar: (dataUrl: string) => Promise<void>;
  uploadCover: (dataUrl: string) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  requestEmailVerify: () => Promise<{ sent: boolean; reason?: string }>;
  requestEmailChange: (email: string) => Promise<{ sent: boolean; pendingEmail: string }>;
  requestPhoneVerify: (phone: string) => Promise<{ sent: boolean; devCode?: string }>;
  confirmPhoneCode: (code: string) => Promise<{ confirmed: boolean }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const hydrate = useCallback(async (token: string) => {
    setClientToken(token);
    setAccessToken(token);
    const profile = await apiMe();
    setUser(profile);
    setStatus('authed');
  }, []);

  useEffect(() => {
    apiRefresh()
      .then((payload) => hydrate(payload.accessToken))
      .catch(() => setStatus('guest'));
  }, [hydrate]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const payload = await apiLogin({ email, password });
      await hydrate(payload.accessToken);
    },
    [hydrate],
  );

  const signUp = useCallback(
    async (input: { email: string; password: string; displayName?: string; locale?: string }) => {
      const payload = await apiRegister(input);
      await hydrate(payload.accessToken);
    },
    [hydrate],
  );

  const signOut = useCallback(async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Сервер мог уже отозвать сессию — выход завершаем локально (ТЗ §5).
    } finally {
      setClientToken(null);
      setUser(null);
      setAccessToken(null);
      setStatus('guest');
    }
  }, []);

  const updateProfile = useCallback(async (input: ProfileInput) => {
    setUser(await apiUpdateProfile(input));
  }, []);
  const uploadAvatar = useCallback(async (dataUrl: string) => {
    setUser(await apiSetAvatar(dataUrl));
  }, []);
  const uploadCover = useCallback(async (dataUrl: string) => {
    setUser(await apiSetCover(dataUrl));
  }, []);
  const changePassword = useCallback(async (current: string, next: string) => {
    await apiChangePassword(current, next);
  }, []);
  const requestEmailVerify = useCallback(async () => {
    const r = await apiRequestEmailVerify();
    setUser(await apiMe());
    return r;
  }, []);
  const requestEmailChange = useCallback(async (email: string) => {
    const r = await apiRequestEmailChange(email);
    setUser(await apiMe());
    return r;
  }, []);
  const requestPhoneVerify = useCallback(async (phone: string) => {
    const r = await apiRequestPhoneVerify(phone);
    setUser(await apiMe());
    return r;
  }, []);
  const confirmPhoneCode = useCallback(async (code: string) => {
    const r = await apiConfirmPhoneCode(code);
    setUser(await apiMe());
    return r;
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      status,
      signIn,
      signUp,
      signOut,
      updateProfile,
      uploadAvatar,
      uploadCover,
      changePassword,
      requestEmailVerify,
      requestEmailChange,
      requestPhoneVerify,
      confirmPhoneCode,
    }),
    [
      user,
      accessToken,
      status,
      signIn,
      signUp,
      signOut,
      updateProfile,
      uploadAvatar,
      uploadCover,
      changePassword,
      requestEmailVerify,
      requestEmailChange,
      requestPhoneVerify,
      confirmPhoneCode,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
