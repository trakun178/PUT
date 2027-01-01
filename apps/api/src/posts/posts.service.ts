import { Injectable, NotFoundException } from '@nestjs/common';
import { postSchema } from '@put/validation';
import { PrismaService } from '../prisma/prisma.service.js';

export interface PostDto {
  id: string;
  text: string;
  images: string[];
  archivedAt: string | null;
  createdAt: string;
}
export type PostScope = 'main' | 'mine' | 'archive';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(p: {
    id: string;
    text: string;
    images: string[];
    archivedAt: Date | null;
    createdAt: Date;
  }): PostDto {
    return {
      id: p.id,
      text: p.text,
      images: p.images,
      archivedAt: p.archivedAt ? p.archivedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    };
  }

  /** Главная = своя лента (после Этапа 2–3 сюда добавятся посты друзей и сообществ). */
  async list(userId: string, scope: PostScope): Promise<PostDto[]> {
    const where =
      scope === 'archive'
        ? { userId, archivedAt: { not: null } }
        : { userId, archivedAt: null };
    const rows = await this.prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map((r) => this.toDto(r));
  }

  async create(userId: string, body: unknown): Promise<PostDto> {
    const dto = postSchema.parse(body);
    const post = await this.prisma.post.create({
      data: { userId, text: dto.text, images: dto.images },
    });
    return this.toDto(post);
  }

  async setArchived(
    userId: string,
    postId: string,
    archived: boolean,
  ): Promise<PostDto> {
    const res = await this.prisma.post.updateMany({
      where: { id: postId, userId },
      data: { archivedAt: archived ? new Date() : null },
    });
    if (res.count === 0)
      throw new NotFoundException({
        code: 'post_not_found',
        message: 'Post not found',
      });
    const row = await this.prisma.post.findUniqueOrThrow({
      where: { id: postId },
    });
    return this.toDto(row);
  }

  async remove(userId: string, postId: string): Promise<{ deleted: true }> {
    await this.prisma.post.deleteMany({ where: { id: postId, userId } });
    return { deleted: true };
  }
}
