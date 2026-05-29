# bun-zod-repro

Minimal reproduction of a **`bun build` bundler defect**: Bun duplicates a
dependency's internal modules when they are reached through two different
package subpaths (here `zod` and `zod/v4/core`) instead of deduplicating them
to a single instance.

- **Not `--compile`-specific** — plain `bun build` reproduces it.
- Observed on Bun **1.3.13** and **1.3.14**, Zod **4.4.3**.

## The defect (deterministic, dependency-free)

`entry-min-dup.ts` imports the public `zod` API and Zod internals from the
`zod/v4/core` subpath in the same graph:

```ts
import { z } from 'zod';
import { $ZodNever, _never, globalRegistry, parse, parseAsync } from 'zod/v4/core';

export const S = z.object({ n: z.number().int(), s: z.string() });
```

Both specifiers resolve to the **same physical files**. Bun should emit each
module once and route both import paths to it — exactly as it already does for
`zod/v4/core/schemas.js`. Instead, `zod/v4/classic/schemas.js` and
`zod/v4/classic/external.js` are each emitted **twice**.

```bash
bun install
bun build --target=bun entry-min-dup.ts --outfile out-min.js

grep -c 'zod/v4/classic/schemas.js'  out-min.js   # => 2   (BUG: should be 1)
grep -c 'zod/v4/classic/external.js' out-min.js   # => 2   (BUG: should be 1)
grep -c 'zod/v4/core/schemas.js'     out-min.js   # => 1   (deduped correctly)
grep -c langchain                    out-min.js   # => 0   (zod only)

bun out-min.js        # runs clean
bun entry-min-dup.ts  # runs clean (from source — no bundling, no duplication)
```

## Why it matters — the crash at scale

The duplicated copies register their exports as lazy thunks
(`number: () => number2`), while the concrete classes
(`var ZodNumber2 = $constructor(...)`) are emitted as plain top-level
statements. Small bundles work only because Bun *happens* to place the
`var ZodNumber2 = …` assignment before any top-level schema construction.

In a large real graph — the public `zod` API bundled together with
`@langchain/core` (which imports `$ZodNever`, `_never`, `globalRegistry`,
`parse`, `parseAsync` from `zod/v4/core`) plus several modules constructing
Zod v4 schemas at top level — the emit order inverts. A schema factory runs
**before** the duplicated copy's class assignment, so the class is still
hoisted-`undefined`:

```
TypeError: undefined is not a constructor
  at _number (.../zod/v4/core/api.js)   // function _number(Class2, params) { return new Class2({...}) }
```

The same code run from source (`bun <file>.ts`) always works — confirming a
bundler dedup/ordering defect, not application code.

## Files

| File | Purpose |
|---|---|
| `entry-min-dup.ts` | **Canonical minimal repro.** `zod` + `zod/v4/core` only; proves the duplication deterministically. |
| `entry.ts` | Max-graph-surface variant (langchain/langgraph/anthropic + `schemas-a..d.ts`). Demonstrates the same duplication; the real-world crash needs the even larger monorepo graph. |
| `schemas-a..d.ts` | Assorted top-level Zod v4 schemas used by `entry.ts`. |

## Reproducing the larger graph

```bash
bun build --target=bun entry.ts --outfile out.js
grep -c 'zod/v4/classic/schemas.js' out.js   # => 2
bun out.js        # runs clean here; the crash appears at full monorepo scale
bun entry.ts      # runs clean from source
```

A self-contained *crashing* repro has proven hard to isolate (the failure is
order/scale-sensitive). The **duplicate emission** above is the deterministic,
dependency-free root defect; deduplicating these modules to a single instance
fixes the fragility.
