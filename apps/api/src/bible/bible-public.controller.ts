import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/guards/public.decorator.js';
import {
  BibleQueryService,
  type ChapterDto,
  type TranslationDto,
  type VerseSearchDto,
} from './bible-query.service.js';

@ApiTags('bible')
@Public()
@Controller('bible')
export class BiblePublicController {
  constructor(private readonly service: BibleQueryService) {}

  @Get('translations')
  @ApiOperation({ summary: 'Каталог переводов с атрибутами правообладателей' })
  @ApiResponse({ status: 200 })
  async translations(): Promise<TranslationDto[]> {
    return this.service.listTranslations();
  }

  @Get('books/:code/chapters/:number')
  @ApiOperation({
    summary: 'Глава книги в выбранном переводе (гостевой доступ)',
  })
  @ApiQuery({
    name: 'translation',
    required: false,
    description: 'Код перевода, по умолчанию первый approved',
  })
  async chapter(
    @Param('code') code: string,
    @Param('number', ParseIntPipe) number: number,
    @Query('translation') translation?: string,
  ): Promise<ChapterDto> {
    return this.service.getChapter(code, number, translation);
  }

  @Get('search')
  @ApiOperation({ summary: 'Поиск по тексту стихов' })
  @ApiQuery({ name: 'q', required: true })
  @ApiQuery({ name: 'translation', required: false })
  @ApiQuery({ name: 'book', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async search(
    @Query('q') q: string,
    @Query('translation') translation?: string,
    @Query('book') book?: string,
    @Query('limit') limit?: string,
    @Query('lang') lang?: string,
  ): Promise<VerseSearchDto[]> {
    return this.service.search(
      q,
      translation,
      book,
      limit ? Number(limit) : 50,
      lang,
    );
  }
}
