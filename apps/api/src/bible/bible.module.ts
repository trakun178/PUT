import { Module } from '@nestjs/common';
import { BibleBooksController } from './bible-books.controller.js';
import { BibleBooksService } from './bible-books.service.js';

@Module({
  controllers: [BibleBooksController],
  providers: [BibleBooksService],
})
export class BibleModule {}
