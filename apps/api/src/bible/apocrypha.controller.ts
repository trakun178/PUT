import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/guards/public.decorator.js';
import {
  ApocryphaService,
  type ApocryphaBookDto,
  type ApocryphaChapterDto,
} from './apocrypha.service.js';

@ApiTags('bible')
@Public()
@Controller('bible/apocrypha')
export class ApocryphaController {
  constructor(private readonly service: ApocryphaService) {}

  @Get()
  @ApiOperation({
    summary: 'Каталог апокрифов (только одобренные владельцем, ADR-018)',
  })
  async books(): Promise<ApocryphaBookDto[]> {
    return this.service.listBooks();
  }

  @Get(':code/chapters/:number')
  @ApiOperation({ summary: 'Глава апокрифа (неканонический текст)' })
  async chapter(
    @Param('code') code: string,
    @Param('number', ParseIntPipe) number: number,
  ): Promise<ApocryphaChapterDto> {
    return this.service.getChapter(code, number);
  }
}
