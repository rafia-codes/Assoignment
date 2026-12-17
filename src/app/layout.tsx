import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "TokenTuner — LLM Cost Optimizer",
  description: "Understand your LLM API spend and estimate deterministic savings from model choice, caching, batching and routing.",
  openGraph: { title: "TokenTuner — LLM Cost Optimizer", description: "Find the savings hiding in your LLM workload.", type: "website" }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
