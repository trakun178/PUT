import { Injectable } from '@nestjs/common';
import { compare as bcryptCompare, hash as bcryptHash } from 'bcryptjs';

/**
 * bcrypt через pure-JS реализацию bcryptjs — соответствует ТЗ §11 («bcrypt или Argon2»).
 * Выбран вместо argon2: не содержит нативных build-скриптов, поэтому стабилен
 * на Windows и в CI при политике pnpm по блокировке postinstall-скриптов.
 * Cost factor 12 — рекомендация OWASP для bcrypt.
 */
const BCRYPT_ROUNDS = 12;

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    return bcryptHash(password, BCRYPT_ROUNDS);
  }

  async verify(passwordHash: string, password: string): Promise<boolean> {
    try {
      return await bcryptCompare(password, passwordHash);
    } catch {
      return false;
    }
  }
}
