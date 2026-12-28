import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/** Маркер публичного эндпоинта — обходит JwtAuthGuard (TЗ §5.1 гостевой режим). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
