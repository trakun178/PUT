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
