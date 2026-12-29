import {
  Controller,
  Get,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { BibleBooksService } from './bible-books.service.js';
import { BookDto } from './dto/book.dto.js';
import { Public } from '../auth/guards/public.decorator.js';

@Public()
@Controller('bible/books')
export class BibleBooksController {
  constructor(private readonly service: BibleBooksService) {}

  @Get()
  @ApiOperation({ summary: 'Список канонических книг Библии' })
  @ApiQuery({ name: 'testament', required: false, enum: ['old', 'new'] })
  @ApiResponse({ status: 200, type: [BookDto] })
  async findAll(
    @Query('testament') testament?: 'old' | 'new',
  ): Promise<BookDto[]> {
    return this.service.findAll(testament);
  }

  @Get(':code')
  @ApiOperation({ summary: 'Книга по каноническому коду' })
  @ApiParam({ name: 'code', example: 'JHN' })
  @ApiResponse({ status: 200, type: BookDto })
  @ApiResponse({ status: 404, description: 'Книга не найдена' })
  async findOne(@Param('code') code: string): Promise<BookDto> {
    const book = await this.service.findByCode(code.toUpperCase());
    if (!book) {
      throw new NotFoundException({
        code: 'book_not_found',
        message: `Book ${code} not found`,
      });
    }
    return book;
  }
}
