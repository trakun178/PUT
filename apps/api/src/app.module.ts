import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module.js';
import { HealthModule } from './health/health.module.js';
import { BibleModule } from './bible/bible.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ChurchesModule } from './churches/churches.module.js';
import { PostsModule } from './posts/posts.module.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    BibleModule,
    AuthModule,
    ChurchesModule,
    PostsModule,
  ],
  providers: [
    // Глобальная защита: все маршруты требуют JWT, кроме помеченных @Public()
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
