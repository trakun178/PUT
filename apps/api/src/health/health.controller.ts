import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service.js';
import type { HealthResponse } from './health.types.js';
import { Public } from '../auth/guards/public.decorator.js';

@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Проверка состояния сервиса и подключения к БД' })
  @ApiResponse({ status: 200, description: 'Сервис работает' })
  @ApiResponse({ status: 503, description: 'База данных недоступна' })
  async check(): Promise<HealthResponse> {
    return this.healthService.check();
  }
}
