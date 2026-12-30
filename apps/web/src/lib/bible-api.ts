import { ApiClientError } from '@put/api-client';

export interface TranslationInfo {
  code: string;
  name: string;
  abbreviation: string;
  languageCode: string;
  publisher: string;
  licenseType: string;
  attributionText: string;
}
export interface BookInfo {
  canonicalCode: string;
  nameKey: string;
  testament: string;
  sortOrder: number;
  chapterCount: number;
}
export interface ChapterVerse {
  verseNumber: number;
  text: string;
}
export interface ChapterData {
  book: { canonicalCode: string; nameKey: string; chapterCount: number };
  translation: { code: string; name: string; attributionText: string };
  chapterNumber: number;
  verses: ChapterVerse[];
}

export async function getJson<T>(path: string): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';
  const res = await fetch(`${base}${path}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  const payload = (await res.json().catch(() => null)) as {
    code?: string;
    message?: string;
  } | null;
  if (!res.ok)
    throw new ApiClientError(
      res.status,
      payload?.code ?? 'unknown',
      payload?.message ?? res.statusText,
    );
  return payload as T;
}

export function fetchTranslations(): Promise<TranslationInfo[]> {
  return getJson('/bible/translations');
}
export function fetchBooks(): Promise<BookInfo[]> {
  return getJson('/bible/books');
}
export function fetchChapter(
  code: string,
  chapter: number,
  translation?: string,
): Promise<ChapterData> {
  const qs = translation ? `?translation=${encodeURIComponent(translation)}` : '';
  return getJson(`/bible/books/${encodeURIComponent(code)}/chapters/${chapter}${qs}`);
}

export interface VerseSearchResult {
  translationCode: string;
  bookCode: string;
  bookNameKey: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
}
export function fetchSearch(
  q: string,
  translation?: string,
  limit = 30,
): Promise<VerseSearchResult[]> {
  const qs = new URLSearchParams({ q, limit: String(limit) });
  if (translation) qs.set('translation', translation);
  return getJson(`/bible/search?${qs.toString()}`);
}
