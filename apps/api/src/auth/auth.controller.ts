import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService, type ProfileDto } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Public } from './guards/public.decorator.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';
import { loginSchema, type LoginDto } from './dto/login.dto.js';
import { refreshSchema } from './dto/refresh.dto.js';

const REFRESH_COOKIE = 'put_rt';
type SessionType = 'browser' | 'persistent';
const ACCESS_HEADER = 'x-access-token';
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/v1/auth',
};

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(201)
  @ApiOperation({ summary: 'Регистрация нового пользователя' })
  @ApiResponse({
    status: 201,
    description: 'Пользователь создан, токены выданы',
  })
  @ApiResponse({ status: 409, description: 'Email уже зарегистрирован' })
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const dto = registerSchema.parse(body) as RegisterDto;
    const result = await this.authService.register(dto);
    this.setRefreshCookie(
      res,
      result.tokens.refreshToken,
      result.tokens.refreshTokenExpiresAt,
      dto.sessionType,
    );
    res.setHeader(ACCESS_HEADER, result.tokens.accessToken);
    return { user: result.user, accessToken: result.tokens.accessToken };
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Вход по email и паролю' })
  @ApiResponse({ status: 200, description: 'Успешный вход' })
  @ApiResponse({ status: 401, description: 'Неверные данные' })
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const dto = loginSchema.parse(body) as LoginDto;
    const result = await this.authService.login(dto);
    this.setRefreshCookie(
      res,
      result.tokens.refreshToken,
      result.tokens.refreshTokenExpiresAt,
      dto.sessionType,
    );
    return { user: result.user, accessToken: result.tokens.accessToken };
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Обновление access-токена через refresh cookie' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const fromCookie = (req.cookies as Record<string, string> | undefined)?.[
      REFRESH_COOKIE
    ];
    const fromBody = (() => {
      try {
        const parsed = refreshSchema.safeParse(req.body ?? {});
        return parsed.success ? parsed.data.refreshToken : undefined;
      } catch {
        return undefined;
      }
    })();
    const token = fromCookie ?? fromBody;
    if (!token) {
      return res.status(401).json({
        code: 'missing_refresh_token',
        message: 'No refresh token provided',
      });
    }
    const sessionType: SessionType =
      (req.body as { sessionType?: SessionType } | undefined)?.sessionType ??
      'browser';
    const result = await this.authService.refresh(token);
    this.setRefreshCookie(
      res,
      result.tokens.refreshToken,
      result.tokens.refreshTokenExpiresAt,
      sessionType,
    );
    return { user: result.user, accessToken: result.tokens.accessToken };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Выход: отзываем текущую refresh-сессию' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = (req.cookies as Record<string, string> | undefined)?.[
      REFRESH_COOKIE
    ];
    if (token) await this.authService.logout(token);
    // Чистим cookie с ТЕМИ ЖЕ параметрами, с какими ставили (иначе не удалится).
    res.clearCookie(REFRESH_COOKIE, COOKIE_OPTS);
    // ВАЖНО: ручной res.send() здесь НЕ делаем — @HttpCode(204) + passthrough
    // завершают ответ сами; прежний res.status(204).send() вызывал ERR_HTTP_HEADERS_SENT.
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({
    summary: 'Текущий пользователь: профиль, стрик, верификация, настройки',
  })
  me(@Req() req: Request): Promise<ProfileDto> {
    return this.authService.me(this.userId(req));
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  @ApiOperation({
    summary: 'Обновить профиль: ФИО, гео, телефон, дата рождения',
  })
  updateProfile(
    @Req() req: Request,
    @Body() body: unknown,
  ): Promise<ProfileDto> {
    return this.authService.updateProfile(this.userId(req), body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/avatar')
  @ApiOperation({
    summary: 'Установить аватар (data-URI после клиентского сжатия)',
  })
  setAvatar(@Req() req: Request, @Body() body: unknown): Promise<ProfileDto> {
    return this.authService.setAvatar(this.userId(req), body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/cover')
  @ApiOperation({
    summary: 'Установить обложку профиля (data-URI после клиентского сжатия)',
  })
  setCover(@Req() req: Request, @Body() body: unknown): Promise<ProfileDto> {
    return this.authService.setCover(this.userId(req), body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/photos')
  @ApiOperation({ summary: 'Добавить фото в альбом или историю (data-URI)' })
  addPhoto(@Req() req: Request, @Body() body: unknown) {
    return this.authService.addPhoto(this.userId(req), body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/photos')
  @ApiOperation({ summary: 'Фото пользователя: альбом и активные истории' })
  listPhotos(@Req() req: Request) {
    return this.authService.listPhotos(this.userId(req));
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/photos/delete')
  @ApiOperation({ summary: 'Удалить своё фото' })
  deletePhoto(@Req() req: Request, @Body() body: { id: string }) {
    return this.authService.deletePhoto(this.userId(req), body.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Смена пароля с проверкой текущего' })
  changePassword(
    @Req() req: Request,
    @Body() body: unknown,
  ): Promise<{ changed: true }> {
    return this.authService.changePassword(this.userId(req), body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify-email/request')
  @ApiOperation({ summary: 'Отправить ссылку подтверждения на текущий email' })
  requestEmailVerify(@Req() req: Request) {
    return this.authService.requestEmailVerify(this.userId(req));
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-email/request')
  @ApiOperation({ summary: 'Запросить смену email (письмо на новый адрес)' })
  requestEmailChange(@Req() req: Request, @Body() body: { email: string }) {
    return this.authService.requestEmailChange(this.userId(req), body.email);
  }

  @Public()
  @Get('verify-email')
  @ApiOperation({ summary: 'Подтверждение email по ссылке из письма' })
  confirmEmail(@Query('token') token: string) {
    return this.authService.confirmEmailToken(token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify-phone/request')
  @ApiOperation({ summary: 'Отправить код подтверждения на телефон' })
  requestPhoneVerify(@Req() req: Request, @Body() body: { phone: string }) {
    return this.authService.requestPhoneVerify(this.userId(req), body.phone);
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify-phone/confirm')
  @ApiOperation({ summary: 'Подтвердить телефон кодом' })
  confirmPhone(@Req() req: Request, @Body() body: { code: string }) {
    return this.authService.confirmPhoneCode(this.userId(req), body.code);
  }

  private userId(req: Request): string {
    return (req.user as { userId: string }).userId;
  }

  private setRefreshCookie(
    res: Response,
    value: string,
    expires: Date,
    sessionType: SessionType,
  ) {
    res.cookie(REFRESH_COOKIE, value, {
      ...COOKIE_OPTS,
      ...(sessionType === 'persistent'
        ? { maxAge: expires.getTime() - Date.now() }
        : {}),
    });
  }
}
