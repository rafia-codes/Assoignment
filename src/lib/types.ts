export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "good-enough" | "cheapest";
export type WorkloadLine = {
  id: string;
  name: string;
  provider: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  repeatedInputPct: number;
  batchPct: number;
};
export type Model = {
  id: string; provider: string; name: string; tier: "frontier" | "mid" | "small";
  inputPerMillion: number; outputPerMillion: number;
  cacheReadPerMillion?: number; cacheWritePerMillion?: number;
  batchDiscount?: number; quality: Record<TaskType, number>;
  source: string; checked: string; hostedOpenWeight?: boolean;
};
export type LineResult = {
  lineId: string; currentCost: number; recommendedModel: Model; optimizedCost: number;
  savings: number; options: Model[]; reason: string;
  levers: { downgrade: number; caching: number; batch: number; routing: number; committed: number };
};
export type CostReport = {
  currentMonthly: number; optimizedMonthly: number; monthlySavings: number;
  annualSavings: number; lines: LineResult[];
  leverTotals: { downgrade: number; caching: number; batch: number; routing: number; committed: number };
};
