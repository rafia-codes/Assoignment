"use client";
import { useMemo, useState } from "react";
import { MODELS } from "@/lib/models";
import { calculateReport } from "@/lib/cost-engine";
import { CostReport, TaskType, WorkloadLine } from "@/lib/types";

const initial: WorkloadLine = {
  id: "work-1",
  name: "Main application",
  provider: "OpenAI",
  modelId: "gpt-4.1",
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 350,
  task: "chat",
  quality: "good-enough",
  repeatedInputPct: 35,
  batchPct: 10,
};
const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
export default function Optimizer() {
  const [lines, setLines] = useState<WorkloadLine[]>([initial]);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [report, setReport] = useState<CostReport | null>(null);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [savedUrl, setSavedUrl] = useState("");
  const modelsFor = (provider: string) =>
    MODELS.filter((m) => m.provider === provider);
  const update = (id: string, key: keyof WorkloadLine,  value: WorkloadLine[keyof WorkloadLine]) =>
    setLines((old) =>
      old.map((l) =>
        l.id === id
          ? {
              ...l,
              [key]: value,
              ...(key === "provider"
                ? {
                    modelId:
                      MODELS.find((m) => m.provider === value)?.id ?? l.modelId,
                  }
                : {}),
            }
          : l,
      ),
    );
  const run = () => {
    setReport(calculateReport(lines));
    setMessage("");
  };
  async function parseAI() {
    if (!description.trim()) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "AI intake unavailable");
      setLines(data.lines);
      setReport(null);
      setMessage(
        "Extracted fields loaded. Review and edit them before calculating.",
      );
    } catch (e) {
      setMessage(
        "AI intake unavailable; manual form remains ready. " +
          (e instanceof Error ? e.message : ""),
      );
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!report || !email.includes("@")) {
      setMessage("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, lines, report }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not save report");
      setSavedUrl(data.url);
      setMessage(
        "Report saved. Check your inbox if email delivery is configured.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save report.");
    } finally {
      setBusy(false);
    }
  }
  const total = useMemo(() => report?.monthlySavings ?? 0, [report]);
  return (
    <div>
      <section className="panel">
        <h2>1. Describe your workload (optional AI intake)</h2>
        <div className="field">
          <label>Describe your LLM usage in plain English</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="We run a support bot using GPT-4.1, around 40k chats/month, 1,800 input tokens and 350 output tokens per chat. About a third of the prompt is repeated."
          />
        </div>
        <div className="actions">
          <button
            className="btn secondary"
            onClick={parseAI}
            disabled={busy || !description.trim()}
          >
            {busy ? "Working…" : "Extract workload with AI"}
          </button>
          <span className="muted" style={{ fontSize: 12, alignSelf: "center" }}>
            Requires server-side OPENAI_API_KEY. Manual entry works without AI.
          </span>
        </div>
      </section>
      {lines.map((l, i) => (
        <section className="panel" key={l.id}>
          <div className="linehead">
            <h2>2. Workload line {i + 1}</h2>
            {lines.length > 1 && (
              <button
                className="btn secondary"
                onClick={() => setLines((v) => v.filter((x) => x.id !== l.id))}
              >
                Remove
              </button>
            )}
          </div>
          <div className="grid">
            <div className="field">
              <label>Workload name</label>
              <input
                value={l.name}
                onChange={(e) => update(l.id, "name", e.target.value)}
              />
            </div>
            <div className="field">
              <label>Provider</label>
              <select
                value={l.provider}
                onChange={(e) => update(l.id, "provider", e.target.value)}
              >
                {[...new Set(MODELS.map((m) => m.provider))].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Current model</label>
              <select
                value={l.modelId}
                onChange={(e) => update(l.id, "modelId", e.target.value)}
              >
                {modelsFor(l.provider).map((m) => (
                  <option value={m.id} key={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Requests per month</label>
              <input
                type="number"
                min="0"
                value={l.requestsPerMonth}
                onChange={(e) =>
                  update(l.id, "requestsPerMonth", Number(e.target.value))
                }
              />
            </div>
            <div className="field">
              <label>Average input tokens / request</label>
              <input
                type="number"
                min="0"
                value={l.inputTokens}
                onChange={(e) =>
                  update(l.id, "inputTokens", Number(e.target.value))
                }
              />
            </div>
            <div className="field">
              <label>Average output tokens / request</label>
              <input
                type="number"
                min="0"
                value={l.outputTokens}
                onChange={(e) =>
                  update(l.id, "outputTokens", Number(e.target.value))
                }
              />
            </div>
            <div className="field">
              <label>Task type</label>
              <select
                value={l.task}
                onChange={(e) =>
                  update(l.id, "task", e.target.value as TaskType)
                }
              >
                {[
                  ["chat", "Chat"],
                  ["classification", "Classification / extraction"],
                  ["summarisation", "Summarisation"],
                  ["code", "Code generation"],
                  ["rag", "RAG / Q&A"],
                  ["agentic", "Agentic / multi-step"],
                ].map(([v, n]) => (
                  <option value={v} key={v}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Quality requirement</label>
              <select
                value={l.quality}
                onChange={(e) =>
                  update(
                    l.id,
                    "quality",
                    e.target.value as WorkloadLine["quality"],
                  )
                }
              >
                <option value="frontier">Must stay frontier</option>
                <option value="good-enough">Good enough is fine</option>
                <option value="cheapest">Cheapest that works</option>
              </select>
            </div>
            <div className="field">
              <label>Repeated input prefix (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={l.repeatedInputPct}
                onChange={(e) =>
                  update(l.id, "repeatedInputPct", Number(e.target.value))
                }
              />
            </div>
            <div className="field">
              <label>Requests that can wait up to 24h (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={l.batchPct}
                onChange={(e) =>
                  update(l.id, "batchPct", Number(e.target.value))
                }
              />
            </div>
          </div>
        </section>
      ))}
      <div className="actions">
        <button
          className="btn secondary"
          onClick={() =>
            setLines((v) => [
              ...v,
              {
                ...initial,
                id: `work-${Date.now()}`,
                name: `Workload ${v.length + 1}`,
              },
            ])
          }
        >
          + Add workload line
        </button>
        <button className="btn" onClick={run}>
          Calculate my savings →
        </button>
      </div>
      {message && (
        <p className="muted" role="status">
          {message}
        </p>
      )}
      {report && (
        <section className="panel" style={{ marginTop: 28 }}>
          <div className="eyebrow">Your optimization report</div>
          <h2 style={{ fontSize: 26, marginTop: 8 }}>
            Potentially save {fmt(report.monthlySavings)} every month
          </h2>
          <div className="metrics">
            <div className="metric">
              <small>Current monthly spend</small>
              <strong>{fmt(report.currentMonthly)}</strong>
            </div>
            <div className="metric">
              <small>Optimized monthly spend</small>
              <strong>{fmt(report.optimizedMonthly)}</strong>
            </div>
            <div className="metric">
              <small>Annual savings</small>
              <strong className="success">{fmt(report.annualSavings)}</strong>
            </div>
          </div>
          <h2 style={{ marginTop: 25 }}>Per-workload recommendation</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Workload</th>
                  <th>Current</th>
                  <th>Suggested</th>
                  <th>Current cost</th>
                  <th>New cost</th>
                  <th>Saving</th>
                </tr>
              </thead>
              <tbody>
                {report.lines.map((r) => (
                  <tr key={r.lineId}>
                    <td>{lines.find((l) => l.id === r.lineId)?.name}</td>
                    <td>{lines.find((l) => l.id === r.lineId)?.modelId}</td>
                    <td>{r.recommendedModel.name}</td>
                    <td>{fmt(r.currentCost)}</td>
                    <td>{fmt(r.optimizedCost)}</td>
                    <td className="success">{fmt(r.savings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 style={{ marginTop: 25 }}>Savings by lever</h2>
          {Object.entries(report.leverTotals).map(([name, value]) => (
            <div key={name} style={{ margin: "13px 0" }}>
              <div className="linehead">
                <span style={{ textTransform: "capitalize" }}>{name}</span>
                <strong>{fmt(value)}</strong>
              </div>
              <div className="bar">
                <span
                  style={{
                    width: `${report.monthlySavings ? Math.min(100, (value / report.monthlySavings) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12 }}>
            Savings are applied sequentially: model downgrade → caching → batch
            → routing → assumed 20% committed-capacity discount. Routing assumes
            30% of classification/summarisation traffic can use a qualifying
            small model. These assumptions need validation for your workload.
          </p>
          {total > 1000 ? (
            <div className="notice">
              Your estimated savings exceed $1,000/month. Meterline-style
              committed capacity may be worth evaluating. This demo assumes an
              additional 20% discount; it is not a quote.
            </div>
          ) : total < 50 ? (
            <div className="notice">
              Your estimated savings are below $50/month. Your current setup may
              already be efficient; avoid switching models without quality
              testing.
            </div>
          ) : null}
          <div
            className="panel"
            style={{ marginTop: 20, background: "#0b1423" }}
          >
            <h2>Save this report</h2>
            <div className="grid">
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                />
              </div>
              <div className="field">
                <label>Company (optional)</label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company name"
                />
              </div>
            </div>
            <div className="actions">
              <button className="btn" onClick={save} disabled={busy}>
                Save report by email
              </button>
            </div>
            {savedUrl && (
              <p className="success">
                Public report: <a href={savedUrl}>{savedUrl}</a>
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
