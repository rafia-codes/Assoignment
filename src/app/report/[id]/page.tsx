import { notFound } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";

type ReportLine = {
  lineId: string;
  currentModel?: string;
  recommendedModel?: {
    name?: string;
  };
  savings: number;
};


async function load(id: string) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return null;
  const r = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=id,report,workloads`,
    {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      cache: "no-store",
    },
  );
  if (!r.ok) return null;
  const rows = await r.json();
  return rows[0] ?? null;
}
const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n || 0);
export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await load(id);
  if (!row) notFound();
  const r = row.report;
  return (
    <main className="shell">
      <header className="nav">
        <div className="brand">◈ TokenTuner</div>
        <Link href="/">Create your own report</Link>
      </header>
      <div className="hero">
        <div className="eyebrow">Shared cost audit</div>
        <h1>Estimated savings: {money(r.monthlySavings)}/mo</h1>
        <p>Public report. Contact details are never displayed here.</p>
      </div>
      <section className="panel">
        <div className="metrics">
          <div className="metric">
            <small>Current monthly spend</small>
            <strong>{money(r.currentMonthly)}</strong>
          </div>
          <div className="metric">
            <small>Optimized monthly spend</small>
            <strong>{money(r.optimizedMonthly)}</strong>
          </div>
          <div className="metric">
            <small>Annual savings</small>
            <strong>{money(r.annualSavings)}</strong>
          </div>
        </div>
        <h2 style={{ marginTop: 24 }}>Workload recommendations</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Current model</th>
              <th>Recommended</th>
              <th>Saving</th>
            </tr>
          </thead>
          <tbody>
            {(r.lines || []).map((x: ReportLine) => (
              <tr key={x.lineId}>
                <td>{x.currentModel || "Current model"}</td>
                <td>{x.recommendedModel?.name}</td>
                <td>{money(x.savings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
