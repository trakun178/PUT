import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PostsService, type PostDto, type PostScope } from './posts.service.js';

@ApiTags('posts')
@UseGuards(JwtAuthGuard)
@Controller('posts')
export class PostsController {
  constructor(private readonly service: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Личная лента: main / mine / archive' })
  list(
    @Req() req: Request,
    @Query('scope') scope?: string,
  ): Promise<PostDto[]> {
    const s: PostScope =
      scope === 'mine' || scope === 'archive' ? scope : 'main';
    return this.service.list(this.userId(req), s);
  }

  @Post()
  @ApiOperation({ summary: 'Создать пост (текст + до 4 фото)' })
  create(@Req() req: Request, @Body() body: unknown): Promise<PostDto> {
    return this.service.create(this.userId(req), body);
  }

  @Post(':id/archive')
  @ApiOperation({ summary: 'Убрать пост в архив' })
  archive(@Req() req: Request, @Param('id') id: string): Promise<PostDto> {
    return this.service.setArchived(this.userId(req), id, true);
  }

  @Post(':id/unarchive')
  @ApiOperation({ summary: 'Вернуть пост из архива' })
  unarchive(@Req() req: Request, @Param('id') id: string): Promise<PostDto> {
    return this.service.setArchived(this.userId(req), id, false);
  }

  @Post(':id/delete')
  @ApiOperation({ summary: 'Удалить свой пост' })
  remove(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<{ deleted: true }> {
    return this.service.remove(this.userId(req), id);
  }

  private userId(req: Request): string {
    return (req.user as { userId: string }).userId;
  }
}
