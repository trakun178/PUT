import { getJson } from '@/lib/bible-api';

export interface ApocryphaBookInfo {
  code: string;
  titleText: string;
  chapterCount: number;
}
export interface ApocryphaChapterData {
  book: { code: string; titleText: string };
  chapterNumber: number;
  verses: Array<{ verseNumber: number; text: string }>;
}

export function fetchApocryphaBooks(): Promise<ApocryphaBookInfo[]> {
  return getJson('/bible/apocrypha');
}
export function fetchApocryphaChapter(code: string, n: number): Promise<ApocryphaChapterData> {
  return getJson(`/bible/apocrypha/${encodeURIComponent(code)}/chapters/${n}`);
}
