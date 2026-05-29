import { z } from 'zod';

export const ApiSchema = z.object({
  endpoints: z.array(
    z.object({
      path: z.string(),
      method: z.enum(['GET', 'POST', 'PUT', 'DELETE']),
      timeout: z.number().int().positive().default(5000),
      retries: z.number().int().min(0).max(10).default(3),
    }),
  ),
  rateLimit: z
    .union([z.number().int().positive(), z.literal('unlimited')])
    .default('unlimited'),
});

export const StateSchema = z.object({
  count: z.number().int().default(0),
  items: z.array(z.string()).default([]),
  status: z.enum(['idle', 'running', 'done']).default('idle'),
  nested: z
    .object({ depth: z.number().int(), flag: z.boolean().default(false) })
    .optional(),
});

export type ApiSchemaT = z.infer<typeof ApiSchema>;
export type StateSchemaT = z.infer<typeof StateSchema>;
