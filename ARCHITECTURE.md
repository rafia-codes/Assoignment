# Architecture

```mermaid
flowchart TD
  U[Visitor] --> UI[Next.js workload form]
  UI -->|plain English| AI[Server intake route]
  AI --> LLM[LLM provider]
  AI --> Z[Zod schema validation]
  Z --> UI
  UI --> CE[Deterministic cost engine]
  CE --> R[Results and lever breakdown]
  R -->|email + report| API[Server report route]
  API --> DB[(Supabase Postgres)]
  API --> MAIL[Resend]
  PUB[Public report URL] --> DB
```

## Data flow
1. User enters one or more workloads manually or submits a plain-English description.
2. The server-side intake endpoint calls the configured LLM with JSON mode and a constrained catalog.
3. Zod validates the output; failures return a clear error and leave manual input available.
4. The browser calculates costs using deterministic TypeScript functions.
5. The user reviews results, then optionally submits email/company details.
6. The server stores lead details and report JSON in Supabase. The public report endpoint selects only public report fields.

## Stack
Next.js App Router + React + TypeScript provides a single deployable application and typed server routes. Zod validates untrusted AI output. Supabase Postgres stores leads and reports. Resend handles optional transactional email. Vitest covers cost and schema logic.

## Cost and latency boundaries
AI is only used for intake; arithmetic is local and deterministic. Input is capped at 5,000 characters and the request asks for at most 10 workload lines. The LLM key remains server-side. **A true per-IP limiter and durable daily spend ledger still need to be implemented before public release**; configure provider-side budget limits as an additional safeguard. Do not claim the $5/day cap is enforced until that control is implemented and tested.

## Scaling to 10,000 reports/day
Move report persistence to a managed queue-backed write path, add Redis-backed rate limiting and idempotency, cache immutable report payloads, use database connection pooling, add observability and retention jobs, and separate AI intake into a bounded worker service. Add load tests and alerting for spend and latency.
