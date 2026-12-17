# Automated tests

Run `npm test`.

| File | Coverage |
|---|---|
| `src/lib/cost-engine.test.ts` | token cost arithmetic, optimized spend ceiling, frontier constraint, caching, batch, routing, sequential levers/no double-counting, multi-line aggregation |
| `src/lib/schema.test.ts` | valid intake JSON, invalid task rejection, out-of-range percentage rejection |

There are 11 test cases. Add endpoint integration tests for AI timeout, malformed provider output, Supabase failure and abuse protection before production.
