import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Public } from './guards/public.decorator.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';
import { loginSchema, type LoginDto } from './dto/login.dto.js';
import { refreshSchema, type RefreshDto } from './dto/refresh.dto.js';

const REFRESH_COOKIE = 'put_rt';
type SessionType = 'browser' | 'persistent';
const ACCESS_HEADER = 'x-access-token';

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
    res.clearCookie(REFRESH_COOKIE);
    return res.status(204).send();
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Текущий пользователь' })
  async me(@Req() req: Request) {
    const user = req.user as { userId: string };
    return this.authService.me(user.userId);
  }

  private setRefreshCookie(
    res: Response,
    value: string,
    expires: Date,
    sessionType: 'browser' | 'persistent',
  ) {
    res.cookie(REFRESH_COOKIE, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      // browser = сессионная cookie (умирает с закрытием браузера),
      // persistent = 30 дней (мобильное приложение, TЗ §5).
      ...(sessionType === 'persistent'
        ? { maxAge: expires.getTime() - Date.now() }
        : {}),
      path: '/api/v1/auth',
    });
  }
}
