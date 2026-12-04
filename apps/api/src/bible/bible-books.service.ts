import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookDto } from './dto/book.dto.js';

@Injectable()
export class BibleBooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(testament?: 'old' | 'new'): Promise<BookDto[]> {
    const books = await this.prisma.bibleBook.findMany({
      where: testament ? { testament } : undefined,
      orderBy: { sortOrder: 'asc' },
    });
    return plainToInstance(BookDto, books, {
      excludeExtraneousValues: true,
    }) as unknown as BookDto[];
  }
  async findByCode(canonicalCode: string): Promise<BookDto | null> {
    const book = await this.prisma.bibleBook.findUnique({
      where: { canonicalCode },
    });
    if (!book) return null;
    return plainToInstance(BookDto, book, { excludeExtraneousValues: true });
  }
}
