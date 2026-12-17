# LLM prompts

## Workload extraction prompt

The server uses this system prompt (see `src/app/api/intake/route.ts`):

> Extract workload data from user text. Return JSON only with a `lines` array. Each line contains id, name, provider, modelId, requestsPerMonth, inputTokens, outputTokens, task, quality, repeatedInputPct and batchPct. Do not invent exact values. Use conservative defaults when values are absent. Choose a model only from the supported catalog. Return no more than 10 lines.

The live implementation includes the full constrained prompt and catalog IDs in code. It uses JSON mode and validates the response with Zod before returning it to the UI.

## Why
The task is extraction and normalization, where an LLM can help interpret free-form descriptions. Cost arithmetic and optimization remain deterministic to keep outputs reproducible and auditable.

## Failure handling
Missing key, provider error, invalid JSON or schema mismatch returns an error. Manual form remains usable.

## What did not work
TODO: After testing, document a real ambiguous input, the failure it caused, and how you changed the prompt or validation.
