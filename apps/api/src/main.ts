import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpApiErrorFilter } from './common/http-api-error.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Глобальный префикс по TЗ §9
  app.setGlobalPrefix('api/v1');

  // Единый формат ошибок
  app.useGlobalFilters(new HttpApiErrorFilter());

  // Валидация входящих запросов (расширим Zod-схемами на Этапе 5)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS для локальных фронтендов (web/admin/mobile)
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'exp://localhost:8081',
    ],
    credentials: true,
  });

  // OpenAPI/Swagger
  const config = new DocumentBuilder()
    .setTitle('ПУТЬ API')
    .setDescription(
      'Христианская цифровая платформа — Вера. Молитва. Единство.',
    )
    .setVersion('1.0')
    .addTag('health')
    .addTag('bible')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`🚀 ПУТЬ API запущен: http://localhost:${port}/api/v1`);
  console.log(`📖 OpenAPI документация: http://localhost:${port}/api/v1/docs`);
}

bootstrap();
