import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import type {
  Request as ExpressRequest,
  Response as ExpressResponse,
} from 'express';
import { AppModule } from './app.module.js';
import { HttpApiErrorFilter } from './common/http-api-error.filter.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Лимит тела 8mb: data-URI обложки и фото постов больше дефолтных 100kb,
  // иначе Express отвечал 413 и загрузки «не грузились».
  app.useBodyParser('json', { limit: '8mb' });

  app.setGlobalPrefix('api/v1');
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cookieParser());

  // Rate limit на чувствительные операции (ТЗ §11). Ключ по умолчанию IPv6-безопасен.
  const sensitiveLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req: ExpressRequest, res: ExpressResponse) => {
      res.status(429).json({
        code: 'too_many_requests',
        message: 'Rate limit exceeded, try again later',
      });
    },
  });
  app.use('/api/v1/auth/login', sensitiveLimiter);
  app.use('/api/v1/auth/register', sensitiveLimiter);

  app.useGlobalFilters(new HttpApiErrorFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'exp://localhost:8081',
    ],
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('ПУТЬ API')
    .setDescription(
      'Христианская цифровая платформа — Вера. Молитва. Единство.',
    )
    .setVersion('1.0')
    .addTag('auth')
    .addTag('health')
    .addTag('bible')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`🚀 ПУТЬ API запущен: http://localhost:${port}/api/v1`);
  console.log(`📖 OpenAPI документация: http://localhost:${port}/api/v1/docs`);
}

bootstrap();
