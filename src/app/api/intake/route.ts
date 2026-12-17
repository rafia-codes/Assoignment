import { NextRequest, NextResponse } from "next/server";
import { intakeSchema } from "@/lib/schema";
import { MODELS } from "@/lib/models";

export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  const { description } = await req.json().catch(()=>({}));
  if (typeof description !== "string" || description.length < 10 || description.length > 5000)
    return NextResponse.json({error:"Description must be 10–5,000 characters."},{status:400});
  if (!process.env.OPENAI_API_KEY)
    return NextResponse.json({error:"AI is not configured. Continue with manual entry."},{status:503});
  try {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method:"POST", headers:{"Authorization":`Bearer ${process.env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({model,temperature:0,response_format:{type:"json_object"},messages:[
        {role:"system",content:`Extract workload data from user text. Return JSON only: {"lines":[{"id":"line-1","name":"...","provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq|Together","modelId":"exact catalog id","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"task":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good-enough|cheapest","repeatedInputPct":number,"batchPct":number}]}. Do not invent exact values. If a value is absent use conservative defaults: requests 10000, inputTokens 1000, outputTokens 200, repeatedInputPct 0, batchPct 0. Choose a model only from this catalog: ${MODELS.map(m=>`${m.id} (${m.provider})`).join(", ")}. Use numeric values. Max 10 lines.`},
        {role:"user",content:description}
      ]})
    });
    if(!response.ok) throw new Error("LLM request failed");
    const data=await response.json();
    const parsed=JSON.parse(data.choices?.[0]?.message?.content ?? "{}");
    const checked=intakeSchema.safeParse(parsed);
    if(!checked.success) throw new Error("The AI returned invalid workload data.");
    return NextResponse.json({lines:checked.data.lines});
  } catch {
    return NextResponse.json({error:"AI extraction failed or returned invalid data. Please use the manual form."},{status:502});
  }
}
