import {
  ConflictException,
  UnauthorizedException,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from './password.service.js';
import { TokenService, type IssuedTokens } from './token.service.js';
import type { RegisterDto, LoginDto } from './dto/index.types.js';

export interface AuthResult {
  user: {
    id: string;
    email: string;
    displayName: string | null;
    preferredLocale: string;
  };
  tokens: IssuedTokens;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException({
        code: 'email_taken',
        message: 'Email already registered',
      });
    }

    const passwordHash = await this.passwords.hash(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        displayName: dto.displayName ?? null,
        preferredLocale: dto.locale ?? 'ru',
      },
    });

    // Создаём дефолтные настройки пользователя одним транзакционным запросом
    await this.prisma.userSettings.create({ data: { userId: user.id } });

    const issued = await this.tokens.issueRefreshToken(
      user.id,
      'initial-session',
    );
    return {
      user: {
        id: user.id,
        email: user.email!,
        displayName: user.displayName,
        preferredLocale: user.preferredLocale,
      },
      tokens: {
        ...issued,
        accessToken: this.tokens.signAccessToken({
          sub: user.id,
          email: user.email!,
          locale: user.preferredLocale,
        }),
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user || !user.passwordHash || user.status !== 'active') {
      // Единое сообщение для «нет такого юзера» и «неверный пароль» — предотвращает enumeration (TЗ §11)
      throw new UnauthorizedException({
        code: 'invalid_credentials',
        message: 'Invalid email or password',
      });
    }

    const ok = await this.passwords.verify(user.passwordHash, dto.password);
    if (!ok) {
      throw new UnauthorizedException({
        code: 'invalid_credentials',
        message: 'Invalid email or password',
      });
    }

    const issued = await this.tokens.issueRefreshToken(user.id, 'login');
    return {
      user: {
        id: user.id,
        email: user.email!,
        displayName: user.displayName,
        preferredLocale: user.preferredLocale,
      },
      tokens: {
        ...issued,
        accessToken: this.tokens.signAccessToken({
          sub: user.id,
          email: user.email!,
          locale: user.preferredLocale,
        }),
      },
    };
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    const validated = await this.tokens.validateRefreshToken(refreshToken);
    if (!validated) {
      throw new UnauthorizedException({
        code: 'invalid_refresh_token',
        message: 'Refresh token is invalid or expired',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: validated.userId },
    });
    if (!user || user.status !== 'active') {
      throw new UnauthorizedException({
        code: 'user_inactive',
        message: 'Account is not active',
      });
    }

    const rotated = await this.tokens.rotateRefreshToken(refreshToken, user.id);
    return {
      user: {
        id: user.id,
        email: user.email!,
        displayName: user.displayName,
        preferredLocale: user.preferredLocale,
      },
      tokens: {
        ...rotated,
        accessToken: this.tokens.signAccessToken({
          sub: user.id,
          email: user.email!,
          locale: user.preferredLocale,
        }),
      },
    };
  }

  async logout(refreshToken: string): Promise<void> {
    const validated = await this.tokens.validateRefreshToken(refreshToken);
    if (!validated) return; // Идемпотентно: выход без действующего токена — успех
    await this.tokens.revokeSession(validated.sessionId);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { settings: true },
    });
    if (!user)
      throw new BadRequestException({
        code: 'user_not_found',
        message: 'User not found',
      });
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      preferredLocale: user.preferredLocale,
      status: user.status,
      settings: user.settings,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
