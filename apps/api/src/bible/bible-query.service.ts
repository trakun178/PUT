import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

export interface TranslationDto {
  code: string;
  name: string;
  abbreviation: string;
  languageCode: string;
  publisher: string;
  licenseType: string;
  attributionText: string;
}
export interface ChapterDto {
  book: { canonicalCode: string; nameKey: string; chapterCount: number };
  translation: { code: string; name: string; attributionText: string };
  chapterNumber: number;
  verses: Array<{ verseNumber: number; text: string }>;
}
export interface VerseSearchDto {
  translationCode: string;
  bookCode: string;
  bookNameKey: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
}

/** Алиасы книг ru/en (нижний регистр, без конечной точки) → canonicalCode (ADR-032). */
const BOOK_ALIASES: Record<string, string> = {
  бытие: 'GEN',
  быт: 'GEN',
  genesis: 'GEN',
  gen: 'GEN',
  исход: 'EXO',
  исх: 'EXO',
  exodus: 'EXO',
  exo: 'EXO',
  левит: 'LEV',
  лев: 'LEV',
  leviticus: 'LEV',
  lev: 'LEV',
  числа: 'NUM',
  чис: 'NUM',
  numbers: 'NUM',
  num: 'NUM',
  второзаконие: 'DEU',
  втор: 'DEU',
  deuteronomy: 'DEU',
  deut: 'DEU',
  'иисус навин': 'JOS',
  нав: 'JOS',
  joshua: 'JOS',
  josh: 'JOS',
  судьи: 'JDG',
  суд: 'JDG',
  judges: 'JDG',
  judg: 'JDG',
  руфь: 'RUT',
  руф: 'RUT',
  ruth: 'RUT',
  '1 царств': '1SA',
  '1 цар': '1SA',
  '1 samuel': '1SA',
  '1 sam': '1SA',
  '2 царств': '2SA',
  '2 цар': '2SA',
  '2 samuel': '2SA',
  '2 sam': '2SA',
  '3 царств': '1KI',
  '3 цар': '1KI',
  '1 kings': '1KI',
  '1 king': '1KI',
  '4 царств': '2KI',
  '4 цар': '2KI',
  '2 kings': '2KI',
  '2 king': '2KI',
  '1 паралипоменон': '1CH',
  '1 пар': '1CH',
  '1 chronicles': '1CH',
  '1 chr': '1CH',
  '2 паралипоменон': '2CH',
  '2 пар': '2CH',
  '2 chronicles': '2CH',
  '2 chr': '2CH',
  ездра: 'EZR',
  ездр: 'EZR',
  ezra: 'EZR',
  ezr: 'EZR',
  неемия: 'NEH',
  неем: 'NEH',
  nehemiah: 'NEH',
  neh: 'NEH',
  есфирь: 'EST',
  есф: 'EST',
  esther: 'EST',
  est: 'EST',
  иов: 'JOB',
  job: 'JOB',
  псалтирь: 'PSA',
  пс: 'PSA',
  psalms: 'PSA',
  psalm: 'PSA',
  ps: 'PSA',
  притчи: 'PRO',
  прит: 'PRO',
  proverbs: 'PRO',
  prov: 'PRO',
  екклесиаст: 'ECC',
  екк: 'ECC',
  ecclesiastes: 'ECC',
  ecc: 'ECC',
  'песнь песней': 'SNG',
  песн: 'SNG',
  'song of solomon': 'SNG',
  song: 'SNG',
  исаия: 'ISA',
  ис: 'ISA',
  isaiah: 'ISA',
  isa: 'ISA',
  иеремия: 'JER',
  иер: 'JER',
  jeremiah: 'JER',
  jer: 'JER',
  'плач иеремии': 'LAM',
  плач: 'LAM',
  lamentations: 'LAM',
  lam: 'LAM',
  иезекииль: 'EZK',
  иез: 'EZK',
  ezekiel: 'EZK',
  ezek: 'EZK',
  даниил: 'DAN',
  дан: 'DAN',
  daniel: 'DAN',
  dan: 'DAN',
  осия: 'HOS',
  ос: 'HOS',
  hosea: 'HOS',
  hos: 'HOS',
  иоиль: 'JOE',
  иол: 'JOE',
  joel: 'JOE',
  амос: 'AMO',
  ам: 'AMO',
  amos: 'AMO',
  am: 'AMO',
  авдий: 'OBA',
  авд: 'OBA',
  obadiah: 'OBA',
  obad: 'OBA',
  иона: 'JON',
  ион: 'JON',
  jonah: 'JON',
  jon: 'JON',
  михей: 'MIC',
  мих: 'MIC',
  micah: 'MIC',
  mic: 'MIC',
  наум: 'NAM',
  нау: 'NAM',
  nahum: 'NAM',
  nah: 'NAM',
  аввакум: 'HAB',
  авв: 'HAB',
  habakkuk: 'HAB',
  hab: 'HAB',
  софония: 'ZEP',
  соф: 'ZEP',
  zephaniah: 'ZEP',
  zeph: 'ZEP',
  аггей: 'HAG',
  аг: 'HAG',
  haggai: 'HAG',
  hag: 'HAG',
  захария: 'ZEC',
  зах: 'ZEC',
  zechariah: 'ZEC',
  zech: 'ZEC',
  малахия: 'MAL',
  мал: 'MAL',
  malachi: 'MAL',
  mal: 'MAL',
  матфей: 'MAT',
  мф: 'MAT',
  matthew: 'MAT',
  mt: 'MAT',
  matt: 'MAT',
  марк: 'MRK',
  мк: 'MRK',
  mark: 'MRK',
  mk: 'MRK',
  лука: 'LUK',
  лк: 'LUK',
  luke: 'LUK',
  lk: 'LUK',
  иоанн: 'JHN',
  ин: 'JHN',
  john: 'JHN',
  jn: 'JHN',
  деяния: 'ACT',
  де: 'ACT',
  acts: 'ACT',
  римлянам: 'ROM',
  рим: 'ROM',
  romans: 'ROM',
  rom: 'ROM',
  '1 коринфянам': '1CO',
  '1 кор': '1CO',
  '1 corinthians': '1CO',
  '1 cor': '1CO',
  '2 коринфянам': '2CO',
  '2 кор': '2CO',
  '2 corinthians': '2CO',
  '2 cor': '2CO',
  галатам: 'GAL',
  гал: 'GAL',
  galatians: 'GAL',
  gal: 'GAL',
  ефесянам: 'EPH',
  еф: 'EPH',
  ephesians: 'EPH',
  eph: 'EPH',
  филиппийцам: 'PHP',
  фил: 'PHP',
  philippians: 'PHP',
  phil: 'PHP',
  колоссянам: 'COL',
  кол: 'COL',
  colossians: 'COL',
  col: 'COL',
  '1 фессалоникийцам': '1TH',
  '1 фес': '1TH',
  '1 thessalonians': '1TH',
  '1 thess': '1TH',
  '2 фессалоникийцам': '2TH',
  '2 фес': '2TH',
  '2 thessalonians': '2TH',
  '2 thess': '2TH',
  '1 тимофею': '1TI',
  '1 тим': '1TI',
  '1 timothy': '1TI',
  '2 тимофею': '2TI',
  '2 тим': '2TI',
  '2 timothy': '2TI',
  титу: 'TIT',
  тит: 'TIT',
  titus: 'TIT',
  tit: 'TIT',
  филимону: 'PHM',
  флм: 'PHM',
  philemon: 'PHM',
  phlm: 'PHM',
  евреям: 'HEB',
  евр: 'HEB',
  hebrews: 'HEB',
  heb: 'HEB',
  иакова: 'JAS',
  иак: 'JAS',
  james: 'JAS',
  jas: 'JAS',
  '1 петра': '1PE',
  '1 пет': '1PE',
  '1 peter': '1PE',
  '1 pet': '1PE',
  '2 петра': '2PE',
  '2 пет': '2PE',
  '2 peter': '2PE',
  '2 pet': '2PE',
  '1 иоанна': '1JN',
  '1 ин': '1JN',
  '1 john': '1JN',
  '1 jn': '1JN',
  '2 иоанна': '2JN',
  '2 ин': '2JN',
  '2 john': '2JN',
  '2 jn': '2JN',
  '3 иоанна': '3JN',
  '3 ин': '3JN',
  '3 john': '3JN',
  '3 jn': '3JN',
  иуды: 'JUD',
  иуд: 'JUD',
  jude: 'JUD',
  jud: 'JUD',
  откровение: 'REV',
  отк: 'REV',
  revelation: 'REV',
  rev: 'REV',
};

interface RefQuery {
  book?: string;
  chapter: number;
  verse?: number;
}

@Injectable()
export class BibleQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async listTranslations(): Promise<TranslationDto[]> {
    const rows = await this.prisma.bibleTranslation.findMany({
      where: { rightsStatus: 'approved' },
      orderBy: { languageCode: 'asc' },
    });
    return rows.map((r) => ({
      code: r.code,
      name: r.name,
      abbreviation: r.abbreviation,
      languageCode: r.languageCode,
      publisher: r.publisher,
      licenseType: r.licenseType,
      attributionText: r.attributionText,
    }));
  }

  async getChapter(
    bookCode: string,
    chapterNumber: number,
    translationCode?: string,
  ): Promise<ChapterDto> {
    const book = await this.prisma.bibleBook.findUnique({
      where: { canonicalCode: bookCode.toUpperCase() },
    });
    if (!book)
      throw new NotFoundException({
        code: 'book_not_found',
        message: `Book ${bookCode} not found`,
      });
    const translation = translationCode
      ? await this.prisma.bibleTranslation.findUnique({
          where: { code: translationCode.toUpperCase() },
        })
      : await this.prisma.bibleTranslation.findFirst({
          where: { rightsStatus: 'approved' },
          orderBy: { languageCode: 'asc' },
        });
    if (!translation || translation.rightsStatus !== 'approved') {
      throw new NotFoundException({
        code: 'translation_not_found',
        message: 'Translation not available',
      });
    }
    const verses = await this.prisma.bibleVerse.findMany({
      where: { bookId: book.id, translationId: translation.id, chapterNumber },
      orderBy: { verseNumber: 'asc' },
    });
    return {
      book: {
        canonicalCode: book.canonicalCode,
        nameKey: book.nameKey,
        chapterCount: book.chapterCount,
      },
      translation: {
        code: translation.code,
        name: translation.name,
        attributionText: translation.attributionText,
      },
      chapterNumber,
      verses: verses.map((v) => ({ verseNumber: v.verseNumber, text: v.text })),
    };
  }

  /** Разбор ссылок: «15:15», «Ин 3:16», «John 3:16», «глава 15 стих 15», «Мф 5» (ADR-032). */
  private parseReference(raw: string): RefQuery | null {
    const q = raw.trim().toLowerCase().replace(/ё/g, 'е');
    let m = /^(\d+)\s*:\s*(\d+)$/.exec(q);
    if (m) return { chapter: Number(m[1]), verse: Number(m[2]) };
    m = /^глава\s+(\d+)(?:\s+(?:стих|ст)\.?\s*(\d+))?$/.exec(q);
    if (m)
      return { chapter: Number(m[1]), verse: m[2] ? Number(m[2]) : undefined };
    m = /^(.+?)\s+(\d+)\s*:\s*(\d+)$/.exec(q);
    if (m) {
      const book = BOOK_ALIASES[m[1].trim().replace(/\.$/, '')];
      if (book) return { book, chapter: Number(m[2]), verse: Number(m[3]) };
    }
    m = /^(.+?)\s+глава\s+(\d+)(?:\s+(?:стих|ст)\.?\s*(\d+))?$/.exec(q);
    if (m) {
      const book = BOOK_ALIASES[m[1].trim()];
      if (book)
        return {
          book,
          chapter: Number(m[2]),
          verse: m[3] ? Number(m[3]) : undefined,
        };
    }
    m = /^(.+?)\s+(\d+)$/.exec(q);
    if (m) {
      const book = BOOK_ALIASES[m[1].trim().replace(/\.$/, '')];
      if (book) return { book, chapter: Number(m[2]) };
    }
    return null;
  }

  async search(
    q: string,
    translationCode?: string,
    bookCode?: string,
    limit = 50,
    langCode?: string,
  ): Promise<VerseSearchDto[]> {
    const mapDto = (
      v: Prisma.BibleVerseGetPayload<{
        include: { book: true; translation: true };
      }>,
    ): VerseSearchDto => ({
      translationCode: v.translation.code,
      bookCode: v.book.canonicalCode,
      bookNameKey: v.book.nameKey,
      chapterNumber: v.chapterNumber,
      verseNumber: v.verseNumber,
      text: v.text,
    });
    const include = { book: true, translation: true } as const;
    const orderBy: Prisma.BibleVerseOrderByWithRelationInput[] = [
      { book: { sortOrder: 'asc' } },
      { chapterNumber: 'asc' },
      { verseNumber: 'asc' },
    ];
    const trWhere = translationCode
      ? { translation: { code: translationCode.toUpperCase() } }
      : langCode
        ? { translation: { languageCode: langCode.toLowerCase() } }
        : {};
    const bkWhere = bookCode
      ? { book: { canonicalCode: bookCode.toUpperCase() } }
      : {};

    const ref = this.parseReference(q);
    if (ref) {
      const where: Prisma.BibleVerseWhereInput = {
        chapterNumber: ref.chapter,
        ...(ref.verse ? { verseNumber: ref.verse } : {}),
        ...(ref.book ? { book: { canonicalCode: ref.book } } : {}),
        ...bkWhere,
        ...trWhere,
      };
      const rows = await this.prisma.bibleVerse.findMany({
        where,
        include,
        orderBy,
        take: Math.min(ref.verse ? limit : 120, 120),
      });
      return rows.map(mapDto);
    }

    const where: Prisma.BibleVerseWhereInput = {
      text: { contains: q, mode: 'insensitive' },
      ...bkWhere,
      ...trWhere,
    };
    const rows = await this.prisma.bibleVerse.findMany({
      where,
      include,
      orderBy,
      take: Math.min(limit, 100),
    });
    return rows.map(mapDto);
  }
}
