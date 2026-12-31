import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'node:crypto';
import {
  avatarSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '@put/validation';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from './password.service.js';
import { TokenService, type IssuedTokens } from './token.service.js';
import { NotifierService } from './notifier.service.js';
import type { RegisterDto, LoginDto } from './dto/index.types.js';

export interface AuthUserDto {
  id: string;
  email: string;
  displayName: string | null;
  preferredLocale: string;
}

export interface AuthResult {
  user: AuthUserDto;
  tokens: IssuedTokens;
}

/** Полный профиль: данные аккаунта, гео, аватар, стрик, верификация, настройки. */
export interface ProfileDto extends AuthUserDto {
  status: string;
  avatarUrl: string | null;
  fullName: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  phone: string | null;
  birthDate: string | null; // YYYY-MM-DD, приватное поле
  emailVerified: boolean;
  phoneVerified: boolean;
  streakCurrent: number;
  streakLongest: number;
  createdAt: string;
  settings: unknown;
}

type StreakUser = {
  id: string;
  streakCurrent: number;
  streakLongest: number;
  lastActiveOn: Date | null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly notifier: NotifierService,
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
    await this.prisma.userSettings.create({ data: { userId: user.id } });
    await this.touchStreak(user);
    const issued = await this.tokens.issueRefreshToken(
      user.id,
      'initial-session',
    );
    return {
      user: this.toAuthUser(user),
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
    await this.touchStreak(user);
    const issued = await this.tokens.issueRefreshToken(user.id, 'login');
    return {
      user: this.toAuthUser(user),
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
    await this.touchStreak(user);
    const rotated = await this.tokens.rotateRefreshToken(refreshToken, user.id);
    return {
      user: this.toAuthUser(user),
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
    if (!validated) return;
    await this.tokens.revokeSession(validated.sessionId);
  }

  async me(userId: string): Promise<ProfileDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { settings: true },
    });
    if (!user)
      throw new BadRequestException({
        code: 'user_not_found',
        message: 'User not found',
      });
    const touched = await this.touchStreak(user);
    return this.toProfile({ ...user, ...touched });
  }

  async updateProfile(userId: string, body: unknown): Promise<ProfileDto> {
    const dto = updateProfileSchema.parse(body);
    const data: Record<string, unknown> = { ...dto };
    for (const key of [
      'fullName',
      'country',
      'region',
      'city',
      'phone',
    ] as const) {
      if (data[key] === '') data[key] = null;
    }
    if ('birthDate' in data) {
      data.birthDate = dto.birthDate
        ? new Date(`${dto.birthDate}T00:00:00.000Z`)
        : null;
    }
    await this.prisma.user.update({ where: { id: userId }, data });
    return this.me(userId);
  }

  async changePassword(
    userId: string,
    body: unknown,
  ): Promise<{ changed: true }> {
    const dto = changePasswordSchema.parse(body);
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    const ok = await this.passwords.verify(
      user.passwordHash!,
      dto.currentPassword,
    );
    if (!ok) {
      throw new BadRequestException({
        code: 'invalid_current_password',
        message: 'Current password is incorrect',
      });
    }
    const passwordHash = await this.passwords.hash(dto.newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    return { changed: true };
  }

  async setAvatar(userId: string, body: unknown): Promise<ProfileDto> {
    const dto = avatarSchema.parse(body);
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: dto.dataUrl },
    });
    return this.me(userId);
  }

  // ---------- Подтверждение email / телефона (ADR-035) ----------

  private makeToken(): { raw: string; hash: string } {
    const raw = crypto.randomBytes(24).toString('hex');
    return { raw, hash: crypto.createHash('sha256').update(raw).digest('hex') };
  }
  private makeCode(): string {
    return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  }
  private expires(): Date {
    return new Date(Date.now() + 15 * 60 * 1000);
  }

  /** Первичное подтверждение текущего email ссылкой. */
  async requestEmailVerify(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    if (user.emailVerified) return { sent: false, reason: 'already_verified' };
    const { raw, hash } = this.makeToken();
    await this.prisma.verificationToken.create({
      data: {
        userId,
        purpose: 'verify_email',
        channel: 'email',
        destination: user.email!,
        tokenHash: hash,
        expiresAt: this.expires(),
      },
    });
    const link = this.notifier.emailLink(raw);
    await this.notifier.sendEmail(
      user.email!,
      'Подтвердите email — ПУТЬ',
      `Откройте ссылку: ${link}`,
      `<p>Здравствуйте! Подтвердите адрес для аккаунта ПУТЬ:</p><p><a href="${link}">Подтвердить email</a></p><p>Ссылка действует 15 минут.</p>`,
    );
    return { sent: true, channel: 'email' };
  }

  /** Смена email: письмо со ссылкой на НОВЫЙ адрес; старый жив до подтверждения. */
  async requestEmailChange(userId: string, newEmail: string) {
    const email = newEmail.toLowerCase().trim();
    const taken = await this.prisma.user.findUnique({ where: { email } });
    if (taken)
      throw new ConflictException({
        code: 'email_taken',
        message: 'Email already registered',
      });
    const { raw, hash } = this.makeToken();
    await this.prisma.verificationToken.create({
      data: {
        userId,
        purpose: 'change_email',
        channel: 'email',
        destination: email,
        tokenHash: hash,
        payload: email,
        expiresAt: this.expires(),
      },
    });
    const link = this.notifier.emailLink(raw);
    await this.notifier.sendEmail(
      email,
      'Подтвердите смену email — ПУТЬ',
      `Откройте ссылку: ${link}`,
      `<p>Вы запросили смену адреса на ${email}. Подтвердите:</p><p><a href="${link}">Подтвердить новый email</a></p><p>Если это не вы — проигнорируйте письмо.</p>`,
    );
    return { sent: true, pendingEmail: email };
  }

  /** Обработка клика по ссылке /verify-email?token= (публичный маршрут). */
  async confirmEmailToken(raw: string) {
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    const token = await this.prisma.verificationToken.findUnique({
      where: { tokenHash: hash },
    });
    if (!token || token.usedAt || token.expiresAt < new Date()) {
      throw new BadRequestException({
        code: 'invalid_token',
        message: 'Ссылка недействительна или истекла',
      });
    }
    if (token.purpose === 'verify_email') {
      await this.prisma.user.update({
        where: { id: token.userId },
        data: { emailVerified: true },
      });
    } else if (token.purpose === 'change_email' && token.payload) {
      await this.prisma.user.update({
        where: { id: token.userId },
        data: { email: token.payload, emailVerified: true },
      });
    }
    await this.prisma.verificationToken.update({
      where: { id: token.id },
      data: { usedAt: new Date() },
    });
    return { confirmed: true, purpose: token.purpose };
  }

  /** Подтверждение телефона кодом. На MVP код уходит в лог (dev). */
  async requestPhoneVerify(userId: string, phone: string) {
    const code = this.makeCode();
    await this.prisma.verificationToken.deleteMany({
      where: { userId, purpose: 'verify_phone' },
    });
    await this.prisma.verificationToken.create({
      data: {
        userId,
        purpose: 'verify_phone',
        channel: 'phone',
        destination: phone,
        tokenHash: crypto.createHash('sha256').update(code).digest('hex'),
        expiresAt: this.expires(),
      },
    });
    this.notifier.sendPhoneCode(phone, code);
    const devCode = process.env.NODE_ENV !== 'production' ? code : undefined;
    return { sent: true, channel: 'phone', devCode };
  }

  async confirmPhoneCode(userId: string, code: string) {
    const hash = crypto.createHash('sha256').update(code).digest('hex');
    const token = await this.prisma.verificationToken.findFirst({
      where: { userId, purpose: 'verify_phone', tokenHash: hash, usedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (!token || token.expiresAt < new Date()) {
      throw new BadRequestException({
        code: 'invalid_code',
        message: 'Код неверный или истёк',
      });
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { phoneVerified: true },
    });
    await this.prisma.verificationToken.update({
      where: { id: token.id },
      data: { usedAt: new Date() },
    });
    return { confirmed: true };
  }

  // ---------- Стрик «дней подряд» (UTC-граница дня) ----------

  private async touchStreak(user: StreakUser): Promise<StreakUser> {
    const todayKey = new Date().toISOString().slice(0, 10);
    const lastKey = user.lastActiveOn
      ? new Date(user.lastActiveOn).toISOString().slice(0, 10)
      : null;
    if (lastKey === todayKey) return user;
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);
    const streakCurrent = lastKey === yesterdayKey ? user.streakCurrent + 1 : 1;
    const streakLongest = Math.max(user.streakLongest, streakCurrent);
    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        streakCurrent,
        streakLongest,
        lastActiveOn: new Date(`${todayKey}T00:00:00.000Z`),
      },
      select: {
        id: true,
        streakCurrent: true,
        streakLongest: true,
        lastActiveOn: true,
      },
    });
  }

  private toAuthUser(user: {
    id: string;
    email: string | null;
    displayName: string | null;
    preferredLocale: string;
  }): AuthUserDto {
    return {
      id: user.id,
      email: user.email ?? '',
      displayName: user.displayName,
      preferredLocale: user.preferredLocale,
    };
  }

  private toProfile(user: {
    id: string;
    email: string | null;
    displayName: string | null;
    preferredLocale: string;
    status: string;
    avatarUrl: string | null;
    fullName: string | null;
    country: string | null;
    region: string | null;
    city: string | null;
    phone: string | null;
    birthDate: Date | null;
    emailVerified: boolean;
    phoneVerified: boolean;
    streakCurrent: number;
    streakLongest: number;
    createdAt: Date;
    settings: unknown;
  }): ProfileDto {
    return {
      id: user.id,
      email: user.email ?? '',
      displayName: user.displayName,
      preferredLocale: user.preferredLocale,
      status: user.status,
      avatarUrl: user.avatarUrl,
      fullName: user.fullName,
      country: user.country,
      region: user.region,
      city: user.city,
      phone: user.phone,
      birthDate: user.birthDate
        ? user.birthDate.toISOString().slice(0, 10)
        : null,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      streakCurrent: user.streakCurrent,
      streakLongest: user.streakLongest,
      createdAt: user.createdAt.toISOString(),
      settings: user.settings,
    };
  }
}
