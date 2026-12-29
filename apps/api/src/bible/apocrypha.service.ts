import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface ApocryphaBookDto {
  code: string;
  titleText: string;
  chapterCount: number;
}
export interface ApocryphaChapterDto {
  book: { code: string; titleText: string };
  chapterNumber: number;
  verses: Array<{ verseNumber: number; text: string }>;
}

@Injectable()
export class ApocryphaService {
  constructor(private readonly prisma: PrismaService) {}

  async listBooks(): Promise<ApocryphaBookDto[]> {
    const rows = await this.prisma.apocryphaBook.findMany({
      where: { rightsStatus: 'approved' }, // ADR-018: только одобренные владельцем
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map((r) => ({
      code: r.code,
      titleText: r.titleText,
      chapterCount: r.chapterCount,
    }));
  }

  async getChapter(
    code: string,
    chapterNumber: number,
  ): Promise<ApocryphaChapterDto> {
    const book = await this.prisma.apocryphaBook.findFirst({
      where: { code, rightsStatus: 'approved' },
    });
    if (!book)
      throw new NotFoundException({
        code: 'apocrypha_not_found',
        message: 'Апокриф недоступен',
      });
    const verses = await this.prisma.apocryphaVerse.findMany({
      where: { bookId: book.id, chapterNumber },
      orderBy: { verseNumber: 'asc' },
    });
    return {
      book: { code: book.code, titleText: book.titleText },
      chapterNumber,
      verses: verses.map((v) => ({ verseNumber: v.verseNumber, text: v.text })),
    };
  }
}
