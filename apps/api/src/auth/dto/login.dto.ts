import { loginSchema } from '@put/validation';
import { z } from 'zod';

export type LoginDto = z.infer<typeof loginSchema>;
export { loginSchema };
