import { z } from "zod";
export const workloadSchema = z.object({
  id: z.string().default("line-1"),
  name: z.string().min(1).max(100),
  provider: z.string(),
  modelId: z.string(),
  requestsPerMonth: z.number().min(0).max(1_000_000_000),
  inputTokens: z.number().min(0).max(10_000_000),
  outputTokens: z.number().min(0).max(10_000_000),
  task: z.enum(["chat","classification","summarisation","code","rag","agentic"]),
  quality: z.enum(["frontier","good-enough","cheapest"]),
  repeatedInputPct: z.number().min(0).max(100),
  batchPct: z.number().min(0).max(100)
});
export const intakeSchema = z.object({ lines: z.array(workloadSchema).min(1).max(10) });
