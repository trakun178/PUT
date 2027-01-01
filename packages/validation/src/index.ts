import { z } from 'zod';

export const localeSchema = z.enum(['ru', 'en']);

export const verseReferenceSchema = z.object({
  translationId: z.string().min(1),
  bookCode: z.string().min(1).max(8),
  chapterNumber: z.number().int().positive(),
  verseNumber: z.number().int().positive(),
});

export const createBookmarkSchema = z.object({
  reference: verseReferenceSchema,
  endVerse: z.number().int().positive().nullable().default(null),
  label: z.string().trim().max(120).nullable().default(null),
});

export const createNoteSchema = z.object({
  title: z.string().trim().max(200).nullable().default(null),
  body: z.string().trim().min(1).max(20000),
  reference: verseReferenceSchema.nullable().default(null),
});

export const createPersonalPrayerSchema = z.object({
  title: z.string().trim().max(200).nullable().default(null),
  body: z.string().trim().min(1).max(20000),
});

export const registerSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(2).max(60).optional(),
  locale: localeSchema.default('ru'),
  sessionType: z.enum(['browser', 'persistent']).default('browser'),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  sessionType: z.enum(['browser', 'persistent']).default('browser'),
});

export const updateProfileSchema = z.object({
  lastName: z.string().trim().min(1).max(60),
  firstName: z.string().trim().min(1).max(60),
  middleName: z.string().trim().max(60).optional(),
  statusText: z.string().trim().max(200).optional(),
  country: z.string().trim().max(80).optional(),
  region: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  churchId: z.string().uuid().nullable().optional(),
  churchCustom: z.string().trim().max(120).optional(),
});

/** Пост личной ленты: текст + до 4 сжатых фото (data-URI). */
export const postSchema = z.object({
  text: z.string().trim().min(1).max(4000),
  images: z.array(z.string().startsWith('data:image/').max(1_500_000)).max(4),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

/** Аватар: data-URI после клиентского сжатия (ADR-034), лимит ~300 КБ. */
export const avatarSchema = z.object({
  dataUrl: z.string().startsWith('data:image/').max(400_000),
});

/** Обложка профиля: data-URI после клиентского сжатия (лимит шире аватара). */
export const coverSchema = z.object({
  dataUrl: z.string().startsWith('data:image/').max(1_500_000),
});

/** Фото альбома/истории: data-URI после клиентского сжатия (ADR-034). */
export const photoSchema = z.object({
  kind: z.enum(['album', 'story']),
  dataUrl: z.string().startsWith('data:image/').max(1_500_000),
  caption: z.string().trim().max(120).optional(),
});
