import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional().nullable(),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  timesPerDay: z.number().int().min(1).max(20)
  ,sortOrder: z.number().int().min(0).max(100000).optional(),
  experienceDifficulty: z.enum(['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH']).optional()
});

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const occurrenceSchema = z.object({ occurrence: z.number().int().min(1).max(20) });
