import { z } from 'zod';

export const NestedConfig = z.object({
  server: z.object({
    port: z.number().int().positive(),
    bind: z.string().default('127.0.0.1'),
  }),
  features: z.object({
    enabled: z.array(z.enum(['a', 'b', 'c'])).default([]),
    limits: z.record(z.string(), z.number().int()).default({}),
  }),
  mode: z.union([z.literal('dev'), z.literal('prod')]).default('dev'),
  retries: z.number().int().min(0).default(2),
});

export const DeepUnion = z.discriminatedUnion('type', [
  z.object({ type: z.literal('num'), val: z.number() }),
  z.object({ type: z.literal('str'), val: z.string() }),
  z.object({ type: z.literal('arr'), val: z.array(z.number()) }),
]);

export type NestedConfigT = z.infer<typeof NestedConfig>;
export type DeepUnionT = z.infer<typeof DeepUnion>;
