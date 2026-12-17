import { CostReport, Model, WorkloadLine } from "./types";
import { MODELS, findModel } from "./models";

const money = (n: number) => Math.max(0, n);
const rawCost = (m: Model, l: WorkloadLine) =>
  (l.requestsPerMonth * l.inputTokens / 1_000_000) * m.inputPerMillion +
  (l.requestsPerMonth * l.outputTokens / 1_000_000) * m.outputPerMillion;

export function calculateLine(line: WorkloadLine) {
  const current = findModel(line.modelId);
  const required = line.quality === "frontier" ? 5 : line.quality === "good-enough" ? 3 : 1;
  const candidates = MODELS.filter(m => m.quality[line.task] >= required)
    .sort((a,b) => rawCost(a,line) - rawCost(b,line));
  const recommended = line.quality === "frontier" ? current : (candidates[0] ?? current);
  const baseline = rawCost(current,line);
  const downgraded = rawCost(recommended,line);
  const downgrade = money(baseline - downgraded);

  // Levers apply sequentially to the remaining spend; no saving is counted twice.
  let remaining = downgraded;
  const cacheable = Math.min(1, Math.max(0, line.repeatedInputPct / 100));
  const cacheRate = recommended.cacheReadPerMillion == null ? 0 : 1 - recommended.cacheReadPerMillion / Math.max(recommended.inputPerMillion, 0.000001);
  const caching = remaining * cacheable * Math.max(0, Math.min(.9, cacheRate));
  remaining -= caching;

  const batchable = Math.min(1, Math.max(0, line.batchPct / 100));
  const batch = remaining * batchable * (recommended.batchDiscount ?? 0);
  remaining -= batch;

  // Route 30% of easy requests to the cheapest model with a conservative tier floor.
  const easyShare = ["classification", "summarisation"].includes(line.task) ? .3 : 0;
  const small = MODELS.filter(m => m.tier === "small" && m.quality[line.task] >= 3)
    .sort((a,b) => rawCost(a,line)-rawCost(b,line))[0];
  const routing = small && easyShare > 0 ? remaining * easyShare * Math.max(0, 1 - rawCost(small,line) / Math.max(rawCost(recommended,line),.000001)) : 0;
  remaining -= routing;

  // Meterline committed capacity is an assumed additional 20% on remaining list-price spend.
  const committed = remaining * .2;
  remaining -= committed;

  const options = candidates.slice(0,3);
  return {
    lineId: line.id, currentCost: baseline, recommendedModel: recommended,
    optimizedCost: Math.max(0, remaining), savings: Math.max(0, baseline - remaining),
    options, reason: recommended.id === current.id ? "Your quality setting keeps the current model; other savings levers are applied." : `${recommended.name} meets the configured quality floor at a lower estimated token cost.`,
    levers: { downgrade, caching, batch, routing, committed }
  };
}

export function calculateReport(lines: WorkloadLine[]): CostReport {
  const results = lines.map(calculateLine);
  const currentMonthly = results.reduce((s,x)=>s+x.currentCost,0);
  const optimizedMonthly = results.reduce((s,x)=>s+x.optimizedCost,0);
  const leverTotals = { downgrade:0,caching:0,batch:0,routing:0,committed:0 };
  results.forEach(r => Object.keys(leverTotals).forEach(k => {
    leverTotals[k as keyof typeof leverTotals] += r.levers[k as keyof typeof r.levers];
  }));
  const monthlySavings = Math.max(0,currentMonthly-optimizedMonthly);
  return { currentMonthly, optimizedMonthly, monthlySavings, annualSavings: monthlySavings*12, lines:results, leverTotals };
}
