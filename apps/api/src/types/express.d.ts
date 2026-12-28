import type { AccessTokenPayload } from '../auth/token.service.js';

declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email?: string; locale: string };
    }
  }
}

export {};
