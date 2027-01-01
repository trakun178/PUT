import { ApiClient } from '@put/api-client';
import { loginSchema, registerSchema } from '@put/validation';

let accessToken: string | null = null;
export function setAccessToken(token: string | null): void {
  accessToken = token;
}
export const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1',
  credentials: 'include',
  getAccessToken: () => accessToken,
});

export interface ProfileUser {
  id: string;
  email: string;
  displayName: string | null;
  preferredLocale: string;
  status: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  lastName: string | null;
  firstName: string | null;
  middleName: string | null;
  fullName: string | null;
  statusText: string | null;
  isVerified: boolean;
  country: string | null;
  region: string | null;
  city: string | null;
  phone: string | null;
  birthDate: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  streakCurrent: number;
  streakLongest: number;
  createdAt: string;
  settings: unknown;
  church: { id: string; name: string; city: string } | null;
  churchCustom: string | null;
}

export interface AuthPayload {
  user: Pick<ProfileUser, 'id' | 'email' | 'displayName' | 'preferredLocale'>;
  accessToken: string;
}

export interface ProfileInput {
  lastName: string;
  firstName: string;
  middleName?: string;
  statusText?: string;
  country?: string;
  region?: string;
  city?: string;
  phone?: string;
  birthDate?: string | null;
  churchId?: string | null;
  churchCustom?: string;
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
export async function apiSetCover(dataUrl: string): Promise<ProfileUser> {
  return api.post<ProfileUser>('/auth/me/cover', { dataUrl });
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

/** Аватар: сжатие до 256px JPEG квадратом (ADR-034). */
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
        ctx.drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          SIZE,
          SIZE,
        );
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

/** Обложка: сжатие по ширине до 1200px с сохранением пропорций. */
export function compressCover(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not_image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const MAX_W = 1200;
        const scale = Math.min(1, MAX_W / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no_ctx');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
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

export interface UserPhotoDto {
  id: string;
  kind: 'album' | 'story';
  url: string;
  caption: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export async function apiListPhotos(): Promise<UserPhotoDto[]> {
  return api.get<UserPhotoDto[]>('/auth/me/photos');
}
export async function apiAddPhoto(input: {
  kind: 'album' | 'story';
  dataUrl: string;
  caption?: string;
}): Promise<UserPhotoDto> {
  return api.post<UserPhotoDto>('/auth/me/photos', input);
}
export async function apiDeletePhoto(id: string): Promise<{ deleted: true }> {
  return api.post<{ deleted: true }>('/auth/me/photos/delete', { id });
}

/** Фото альбома/истории: сжатие до 900px по большей стороне (ADR-034). */
export function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not_image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const MAX = 900;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no_ctx');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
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

function parseName(src: string, lang: 'ru' | 'en'): { first: string; last: string } {
  const w = src.trim().split(/\s+/).filter(Boolean);
  if (w.length === 0) return { first: '', last: '' };
  if (w.length === 1) return { first: w[0], last: '' };
  if (w.length >= 3) return { first: w[1], last: w[0] };
  if (lang === 'en') return { first: w[0], last: w[1] };
  return { first: w[1], last: w[0] };
}
export function formatShortName(src: string, lang: 'ru' | 'en'): string {
  const { first, last } = parseName(src, lang);
  if (!first) return '';
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}
export function initialOf(src: string, lang: 'ru' | 'en'): string {
  return (parseName(src, lang).first || 'Г').charAt(0).toUpperCase();
}
export function splitFullName(
  fullName: string | null,
  lang: 'ru' | 'en',
): { lastName: string; firstName: string; middleName: string } {
  const w = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (w.length >= 3) return { lastName: w[0], firstName: w[1], middleName: w.slice(2).join(' ') };
  if (w.length === 2) {
    if (lang === 'en') return { lastName: w[1], firstName: w[0], middleName: '' };
    return { lastName: w[0], firstName: w[1], middleName: '' };
  }
  if (w.length === 1) return { lastName: '', firstName: w[0], middleName: '' };
  return { lastName: '', firstName: '', middleName: '' };
}
