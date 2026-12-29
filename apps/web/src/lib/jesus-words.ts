/**
 * Слова Иисуса Христа: кураторский датасет v1 (ADR-023).
 * Гранулярность v1 — целостные речи/беседы по главам Евангелий:
 * Нагорная проповедь, миссионерская речь, эсхатологическая беседа,
 * проповедь в горнице и т.д. Уточнение по отдельным стихам — следующие
 * версии датасета; переключатель в UI честно помечен как v1.
 */
export interface JesusWordsRange {
  book: string;
  chapter: number;
  verseFrom: number;
  verseTo: number;
}

const RANGES: JesusWordsRange[] = [
  // Матфей
  { book: 'MAT', chapter: 5, verseFrom: 3, verseTo: 48 },
  { book: 'MAT', chapter: 6, verseFrom: 1, verseTo: 34 },
  { book: 'MAT', chapter: 7, verseFrom: 1, verseTo: 29 },
  { book: 'MAT', chapter: 10, verseFrom: 5, verseTo: 42 },
  { book: 'MAT', chapter: 24, verseFrom: 4, verseTo: 51 },
  { book: 'MAT', chapter: 25, verseFrom: 1, verseTo: 46 },
  { book: 'MAT', chapter: 28, verseFrom: 18, verseTo: 20 },
  // Марк
  { book: 'MRK', chapter: 4, verseFrom: 3, verseTo: 32 },
  { book: 'MRK', chapter: 13, verseFrom: 5, verseTo: 37 },
  // Лука
  { book: 'LUK', chapter: 6, verseFrom: 20, verseTo: 49 },
  { book: 'LUK', chapter: 12, verseFrom: 1, verseTo: 59 },
  { book: 'LUK', chapter: 15, verseFrom: 3, verseTo: 32 },
  { book: 'LUK', chapter: 21, verseFrom: 8, verseTo: 36 },
  // Иоанн
  { book: 'JHN', chapter: 3, verseFrom: 3, verseTo: 21 },
  { book: 'JHN', chapter: 6, verseFrom: 26, verseTo: 65 },
  { book: 'JHN', chapter: 14, verseFrom: 1, verseTo: 31 },
  { book: 'JHN', chapter: 15, verseFrom: 1, verseTo: 27 },
  { book: 'JHN', chapter: 16, verseFrom: 1, verseTo: 33 },
  { book: 'JHN', chapter: 17, verseFrom: 1, verseTo: 26 },
];

export function isJesusWords(book: string, chapter: number, verse: number): boolean {
  return RANGES.some(
    (r) => r.book === book && r.chapter === chapter && verse >= r.verseFrom && verse <= r.verseTo,
  );
}
