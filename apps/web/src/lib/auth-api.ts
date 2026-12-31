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

/** Полный профиль = ответ GET /auth/me (ProfileDto на сервере). */
export interface ProfileUser {
  id: string;
  email: string;
  displayName: string | null;
  preferredLocale: string;
  status: string;
  avatarUrl: string | null;
  fullName: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  phone: string | null;
  birthDate: string | null; // YYYY-MM-DD
  emailVerified: boolean;
  phoneVerified: boolean;
  streakCurrent: number;
  streakLongest: number;
  createdAt: string;
  settings: unknown;
}

export interface AuthPayload {
  user: Pick<ProfileUser, 'id' | 'email' | 'displayName' | 'preferredLocale'>;
  accessToken: string;
}

export interface ProfileInput {
  fullName?: string;
  country?: string;
  region?: string;
  city?: string;
  phone?: string;
  birthDate?: string | null;
}

export async function apiRegister(input: {
  email: string;
  password: string;
  displayName?: string;
  locale?: string;
}): Promise<AuthPayload> {
  const dto = registerSchema.parse(input);
  return api.post<AuthPayload>('/auth/register', { ...dto, sessionType: 'browser' });
}

export async function apiLogin(input: { email: string; password: string }): Promise<AuthPayload> {
  const dto = loginSchema.parse(input);
  return api.post<AuthPayload>('/auth/login', { ...dto, sessionType: 'browser' });
}

export async function apiRefresh(): Promise<AuthPayload> {
  return api.post<AuthPayload>('/auth/refresh', { sessionType: 'browser' });
}

export async function apiMe(): Promise<ProfileUser> {
  return api.get<ProfileUser>('/auth/me');
}

export async function apiUpdateProfile(input: ProfileInput): Promise<ProfileUser> {
  return api.patch<ProfileUser>('/auth/me', input);
}

export async function apiSetAvatar(dataUrl: string): Promise<ProfileUser> {
  return api.post<ProfileUser>('/auth/me/avatar', { dataUrl });
}

export async function apiChangePassword(current: string, next: string): Promise<{ changed: true }> {
  return api.post<{ changed: true }>('/auth/change-password', {
    currentPassword: current,
    newPassword: next,
  });
}

export async function apiRequestEmailVerify(): Promise<{ sent: boolean; reason?: string }> {
  return api.post('/auth/verify-email/request', {});
}
export async function apiRequestEmailChange(
  email: string,
): Promise<{ sent: boolean; pendingEmail: string }> {
  return api.post('/auth/change-email/request', { email });
}
export async function apiConfirmEmailToken(
  token: string,
): Promise<{ confirmed: boolean; purpose: string }> {
  return api.get(`/auth/verify-email?token=${encodeURIComponent(token)}`);
}
export async function apiRequestPhoneVerify(
  phone: string,
): Promise<{ sent: boolean; devCode?: string }> {
  return api.post('/auth/verify-phone/request', { phone });
}
export async function apiConfirmPhoneCode(code: string): Promise<{ confirmed: boolean }> {
  return api.post('/auth/verify-phone/confirm', { code });
}

/**
 * Клиентское сжатие аватара до 256px JPEG (ADR-034): укладывается в лимит
 * avatarSchema (~400 КБ data-URI) и не гоняет исходник через сеть.
 */
export function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not_image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const SIZE = 256;
        const canvas = document.createElement('canvas');
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no_ctx');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch (e) {
        reject(e instanceof Error ? e : new Error('compress_failed'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('load_failed'));
    };
    img.src = url;
  });
}

/**
 * Разбор ФИО. Русская конвенция: Фамилия Имя Отчество.
 * Отображаем ИМЯ + первая буква ФАМИЛИИ («Дмитрий Т.»).
 * Для 2 слов на en считаем Имя Фамилия; на ru — Фамилия Имя.
 */
function parseName(src: string, lang: 'ru' | 'en'): { first: string; last: string } {
  const w = src.trim().split(/\s+/).filter(Boolean);
  if (w.length === 0) return { first: '', last: '' };
  if (w.length === 1) return { first: w[0], last: '' };
  if (w.length >= 3) return { first: w[1], last: w[0] }; // ru ФИО
  if (lang === 'en') return { first: w[0], last: w[1] };
  return { first: w[1], last: w[0] }; // ru Фамилия Имя
}

export function formatShortName(src: string, lang: 'ru' | 'en'): string {
  const { first, last } = parseName(src, lang);
  if (!first) return '';
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

export function initialOf(src: string, lang: 'ru' | 'en'): string {
  const { first } = parseName(src, lang);
  return (first || 'Г').charAt(0).toUpperCase();
}
