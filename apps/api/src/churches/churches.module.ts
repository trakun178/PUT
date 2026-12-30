import { Module } from '@nestjs/common';
import { ChurchesController } from './churches.controller.js';
import { ChurchesService } from './churches.service.js';

@Module({
  controllers: [ChurchesController],
  providers: [ChurchesService],
})
export class ChurchesModule {}
