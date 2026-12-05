import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().max(80).nullable().optional(),
  profileImageUrl: z.string().url().max(2048).refine(value => /^https?:\/\//i.test(value), 'A imagem precisa usar HTTP ou HTTPS').nullable().optional()
});
