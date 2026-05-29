// SMALLEST form that demonstrates the defect (module duplication).
// Importing the public `zod` API AND Zod internals via the `zod/v4/core`
// subpath in one graph makes bun emit zod/v4/classic/{schemas,external}.js
// TWICE instead of deduplicating to a single instance. Depends on zod only —
// no third-party packages. (@langchain/core triggers the same thing in the
// wild because it imports these very symbols from `zod/v4/core`.)
//
// Proof:
//   bun build --target=bun entry-min-dup.ts --outfile out-min.js
//   grep -c 'zod/v4/classic/schemas.js' out-min.js   # => 2 (should be 1)
import { z } from 'zod';
import {
  _never,
  $ZodNever,
  globalRegistry,
  parse,
  parseAsync,
} from 'zod/v4/core';

export const S = z.object({ n: z.number().int(), s: z.string() });

console.log(
  typeof $ZodNever,
  typeof _never,
  typeof globalRegistry,
  typeof parse,
  typeof parseAsync,
);
console.log(S.parse({ n: 1, s: 'a' }));
