import { registerSchema } from '@put/validation';
import { z } from 'zod';

export type RegisterDto = z.infer<typeof registerSchema>;
export { registerSchema };
