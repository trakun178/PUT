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
    if (!book) {
      throw new NotFoundException({
        code: 'book_not_found',
        message: `Book ${bookCode} not found`,
      });
    }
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

  async search(
    q: string,
    translationCode?: string,
    bookCode?: string,
    limit = 50,
  ): Promise<VerseSearchDto[]> {
    const where: Prisma.BibleVerseWhereInput = {
      text: { contains: q, mode: 'insensitive' },
      ...(translationCode
        ? { translation: { code: translationCode.toUpperCase() } }
        : {}),
      ...(bookCode ? { book: { canonicalCode: bookCode.toUpperCase() } } : {}),
    };
    const rows = await this.prisma.bibleVerse.findMany({
      where,
      take: Math.min(limit, 100),
      include: { book: true, translation: true },
      orderBy: [
        { book: { sortOrder: 'asc' } },
        { chapterNumber: 'asc' },
        { verseNumber: 'asc' },
      ],
    });
    return rows.map((v) => ({
      translationCode: v.translation.code,
      bookCode: v.book.canonicalCode,
      bookNameKey: v.book.nameKey,
      chapterNumber: v.chapterNumber,
      verseNumber: v.verseNumber,
      text: v.text,
    }));
  }
}
