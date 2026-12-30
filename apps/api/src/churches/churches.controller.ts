import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/guards/public.decorator.js';
import {
  ChurchesService,
  type ChurchDetail,
  type ChurchListItem,
  type GeoTree,
} from './churches.service.js';

@ApiTags('churches')
@Public()
@Controller('churches')
export class ChurchesController {
  constructor(private readonly service: ChurchesService) {}

  @Get('geo')
  @ApiOperation({ summary: 'Дерево страна → регион → город для фильтров' })
  async geo(): Promise<GeoTree> {
    return this.service.geo();
  }

  @Get()
  @ApiOperation({ summary: 'Поиск церквей по гео и названию' })
  @ApiQuery({ name: 'country', required: false })
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'city', required: false })
  @ApiQuery({ name: 'q', required: false })
  async list(
    @Query('country') country?: string,
    @Query('region') region?: string,
    @Query('city') city?: string,
    @Query('q') q?: string,
  ): Promise<ChurchListItem[]> {
    return this.service.list({ country, region, city, q });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Карточка церкви: описание, иерархия, фото' })
  async detail(@Param('id') id: string): Promise<ChurchDetail> {
    return this.service.detail(id);
  }
}
