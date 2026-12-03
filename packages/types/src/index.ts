export type Locale = 'ru' | 'en';

export type TranslationRightsStatus =
  'draft' | 'pending_review' | 'approved' | 'suspended' | 'rejected';

export interface VerseReference {
  translationId: string;
  bookCode: string;
  chapterNumber: number;
  verseNumber: number;
}

export interface BibleTranslationSummary {
  id: string;
  code: string;
  name: string;
  abbreviation: string;
  languageCode: string;
  publisher: string;
  licenseType: string;
  attributionText: string;
  rightsStatus: TranslationRightsStatus;
}

export interface BibleVerse {
  reference: VerseReference;
  text: string;
}

export interface ChapterPayload {
  translation: BibleTranslationSummary;
  bookCode: string;
  chapterNumber: number;
  verses: BibleVerse[];
  attributionText: string;
}

export interface Bookmark {
  id: string;
  reference: VerseReference;
  endVerse: number | null;
  label: string | null;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string | null;
  body: string;
  reference: VerseReference | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalPrayer {
  id: string;
  title: string | null;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}
