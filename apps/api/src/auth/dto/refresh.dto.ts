import { z } from 'zod';

export const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(100),
});
export type RefreshDto = z.infer<typeof refreshSchema>;
