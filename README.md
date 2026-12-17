# TokenTuner — LLM Cost Optimizer

TokenTuner is a free cost-audit prototype for developers and engineering leads who want to understand LLM API spend. It compares a workload against a centralized model-price catalog and estimates savings from model choice, prompt caching, batch processing, routing and an assumed committed-capacity discount.

## Status

This is a runnable MVP foundation, not a verified production submission. Validate every model ID and price against the official pricing URL, improve quality-tier evidence, configure Supabase/Resend/OpenAI, run all checks, test the deployed app, and complete the real customer research and build log honestly.

## Quick start

1. Install Node.js 20+.
2. `npm install`
3. Copy `.env.example` to `.env.local` and configure optional/required services.
4. `npm run dev`
5. Open http://localhost:3000

Manual cost calculation works without API keys. AI intake requires `OPENAI_API_KEY`. Saving/sharing reports requires Supabase. Email delivery additionally requires Resend.

## Database

Create a Supabase project and run `supabase/schema.sql` in its SQL editor. Add the project URL and service-role key to server environment variables. Never put the service-role key in a `NEXT_PUBLIC_` variable.

## Deploy

Push the repository to GitHub, import it into Vercel, configure the environment variables from `.env.example`, and deploy. Test the public URL, AI fallback, report persistence, and email delivery. A deployment is not complete until you verify those flows.

## Decisions

1. **Deterministic cost engine:** LLMs are not used for arithmetic or model recommendations because repeatability and auditability matter.
2. **AI intake is optional:** manual entry remains available if the LLM is unavailable, times out or returns invalid JSON.
3. **Centralized price catalog:** prices live in one file and each entry links to an official provider pricing page. Prices are not live-fetched; they must be checked before release.
4. **Sequential savings:** each lever operates on the remaining spend to prevent double-counting.
5. **Supabase REST from server routes:** this keeps database credentials off the client and avoids requiring an ORM for a small take-home app.

## Limitations to address before production

- Price catalog includes estimates/placeholders and is explicitly marked for verification.
- Quality scores are provisional heuristics, not validated benchmark rankings. Replace them with evidence-backed per-task tiers in `MODEL_TIERS.md`.
- Provider caching and batch rules differ; confirm eligibility, token thresholds and regional/model restrictions.
- Routing is a simplified estimate, not an implemented production gateway.
- Add a durable per-IP rate limiter and daily LLM spend ledger before public launch. The current endpoint enforces input length but does not yet provide distributed rate limiting or enforce the $5 daily cap.
- Public share route uses server-side data access. Add OG image generation and verify metadata previews before submission.
- The MVP uses one report table; add retention/deletion controls and privacy notice before launch.

## Checks

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`

## Decisions / ownership

This repository is a starter implementation. Review, understand, test and own every change before presenting it as your work.
