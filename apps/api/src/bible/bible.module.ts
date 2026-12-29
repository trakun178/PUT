import { Module } from '@nestjs/common';
import { BibleBooksController } from './bible-books.controller.js';
import { BibleBooksService } from './bible-books.service.js';
import { BiblePublicController } from './bible-public.controller.js';
import { BibleQueryService } from './bible-query.service.js';
import { ApocryphaController } from './apocrypha.controller.js';
import { ApocryphaService } from './apocrypha.service.js';

@Module({
  controllers: [
    BibleBooksController,
    BiblePublicController,
    ApocryphaController,
  ],
  providers: [BibleBooksService, BibleQueryService, ApocryphaService],
})
export class BibleModule {}
