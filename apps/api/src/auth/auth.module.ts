import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { NotifierService } from './notifier.service.js';
import { PasswordService } from './password.service.js';
import { TokenService } from './token.service.js';
import { LocalStrategy } from './strategies/local.strategy.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';

/**
 * Секрет JWT берём из первой найденной переменной окружения (имена в проектах
 * встречаются разные), иначе — из любой переменной с JWT+SECRET/KEY в имени.
 * Дев‑фолбэк только для локальной разработки; в проде секрет обязателен из .env.
 * Значения секретов НЕ коммитим и не пересылаем (ADR-004/010).
 */
function pickJwtSecret(config: ConfigService): string {
  const candidates = [
    'JWT_ACCESS_SECRET',
    'JWT_SECRET',
    'ACCESS_TOKEN_SECRET',
    'JWT_ACCESS_TOKEN_SECRET',
    'SECRET_KEY',
  ];
  for (const name of candidates) {
    const v = config.get<string>(name);
    if (v) return v;
  }
  const found = Object.keys(process.env).find(
    (k) => /JWT/i.test(k) && /(SECRET|KEY)/i.test(k),
  );
  if (found && process.env[found]) return process.env[found] as string;
  return 'put-dev-secret-change-in-prod';
}

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: pickJwtSecret(config),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    NotifierService,
    PasswordService,
    TokenService,
    LocalStrategy,
    JwtStrategy,
  ],
  exports: [AuthService, TokenService],
})
export class AuthModule {}
