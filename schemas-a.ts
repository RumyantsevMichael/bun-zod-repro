import { z } from 'zod';

export const NumberHeavy = z.object({
  port: z.number().int().positive(),
  ratio: z.number().min(0).max(1).default(0.5),
  retries: z.number().int().nonnegative().default(3),
  timeoutMs: z.number().int().positive().default(30000),
});

export const StringHeavy = z.object({
  host: z.string().default('0.0.0.0'),
  name: z.string().min(1),
  url: z.string().url().optional(),
  uuid: z.string().uuid().optional(),
});

export type NumberHeavyT = z.infer<typeof NumberHeavy>;
export type StringHeavyT = z.infer<typeof StringHeavy>;
