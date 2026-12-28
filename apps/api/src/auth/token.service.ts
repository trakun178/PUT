import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { customAlphabet } from 'nanoid';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

/** Cryptographically strong refresh token: 43 chars base62url ≈ 256 bits entropy. */
const nanoId = customAlphabet(
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-',
  43,
);

export interface AccessTokenPayload {
  sub: string; // user UUID
  email?: string;
  locale: string;
}

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  /** Access JWT живёт 15 минут (TЗ §11). Хранится только в памяти клиента / memory storage. */
  signAccessToken(payload: AccessTokenPayload): string {
    return this.jwt.sign(payload, { expiresIn: '15m' });
  }

  /** Refresh токен — случайная строка, в БД сохраняется только SHA-256 хеш. TTL 30 дней (TЗ §11). */
  async issueRefreshToken(
    userId: string,
    deviceLabel?: string,
  ): Promise<IssuedTokens> {
    const raw = nanoId();
    const hash = createHash('sha256').update(raw).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshSession.create({
      data: {
        userId,
        tokenHash: hash,
        expiresAt,
        deviceLabel: deviceLabel ?? null,
      },
    });

    return {
      accessToken: this.signAccessToken({ sub: userId, locale: 'ru' }),
      refreshToken: raw,
      refreshTokenExpiresAt: expiresAt,
    };
  }

  /** Проверка refresh-токена без записи в БД при ошибке — чтобы не давать oracle. */
  async validateRefreshToken(
    raw: string,
  ): Promise<{ sessionId: string; userId: string } | null> {
    const hash = createHash('sha256').update(raw).digest('hex');
    const session = await this.prisma.refreshSession.findFirst({
      where: {
        tokenHash: hash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    if (!session) return null;
    return { sessionId: session.id, userId: session.userId };
  }

  /** Ротация refresh-токена: старый отзываем, новый выдаём (TЗ §11 «ротация refresh-токенов»). */
  async rotateRefreshToken(
    oldRaw: string,
    userId: string,
    deviceLabel?: string,
  ): Promise<IssuedTokens> {
    const oldHash = createHash('sha256').update(oldRaw).digest('hex');
    await this.prisma.refreshSession.updateMany({
      where: { tokenHash: oldHash, userId },
      data: { revokedAt: new Date() },
    });
    return this.issueRefreshToken(userId, deviceLabel);
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.refreshSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.prisma.refreshSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
