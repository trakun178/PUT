import { ApiClient } from '@put/api-client';
import { loginSchema, registerSchema } from '@put/validation';

/** Access-токен живёт в памяти модуля: AuthContext пишет, ApiClient читает. */
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1',
  credentials: 'include',
  getAccessToken: () => accessToken,
});

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string | null;
  preferredLocale: string;
}

export interface AuthPayload {
  user: AuthUser;
  accessToken: string;
}

export async function apiRegister(input: {
  email: string;
  password: string;
  displayName?: string;
  locale?: string;
}): Promise<AuthPayload> {
  const dto = registerSchema.parse(input);
  return api.post<AuthPayload>('/auth/register', dto);
  sessionType: 'browser' as const;
}

export async function apiLogin(input: { email: string; password: string }): Promise<AuthPayload> {
  const dto = loginSchema.parse(input);
  return api.post<AuthPayload>('/auth/login', dto);
  sessionType: 'browser' as const;
}

export async function apiRefresh(): Promise<AuthPayload> {
  return api.post<AuthPayload>('/auth/refresh', { sessionType: 'browser' });
  sessionType: 'browser' as const;
}
