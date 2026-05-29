import { z } from 'zod';

export const LogLevel = z
  .enum(['debug', 'info', 'warn', 'error'])
  .default('info');

export const ListSchema = z.object({
  tags: z.array(z.string()).default([]),
  ports: z.array(z.number().int()).default([]),
  matrix: z.array(z.array(z.number())).optional(),
});

export const UnionSchema = z.object({
  value: z.union([z.string(), z.number(), z.boolean()]),
  level: LogLevel,
  meta: z
    .union([
      z.object({ kind: z.literal('a') }),
      z.object({ kind: z.literal('b') }),
    ])
    .optional(),
});

export type ListSchemaT = z.infer<typeof ListSchema>;
export type UnionSchemaT = z.infer<typeof UnionSchema>;
