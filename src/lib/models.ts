import { Model, TaskType } from "./types";

// Reference catalog for the assignment. Prices are USD per 1M tokens.
// Verify every price against the linked official pricing page on the day you submit.
// Values are intentionally centralized so updates do not require changing the cost engine.
const quality = (frontier: number, mid: number, small: number): Record<TaskType, number> => ({
  chat: frontier, classification: frontier, summarisation: frontier,
  code: frontier, rag: frontier, agentic: frontier
});
export const MODELS: Model[] = [
  {id:"gpt-4.1",provider:"OpenAI",name:"GPT-4.1",tier:"frontier",inputPerMillion:2,outputPerMillion:8,cacheReadPerMillion:.5,batchDiscount:.5,quality:quality(5,5,5),source:"https://openai.com/api/pricing/",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"gpt-4.1-mini",provider:"OpenAI",name:"GPT-4.1 mini",tier:"mid",inputPerMillion:.4,outputPerMillion:1.6,cacheReadPerMillion:.1,batchDiscount:.5,quality:quality(4,4,4),source:"https://openai.com/api/pricing/",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"gpt-4.1-nano",provider:"OpenAI",name:"GPT-4.1 nano",tier:"small",inputPerMillion:.1,outputPerMillion:.4,batchDiscount:.5,quality:quality(3,3,3),source:"https://openai.com/api/pricing/",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"claude-sonnet-4",provider:"Anthropic",name:"Claude Sonnet 4",tier:"frontier",inputPerMillion:3,outputPerMillion:15,cacheReadPerMillion:.3,cacheWritePerMillion:3.75,batchDiscount:.5,quality:quality(5,5,5),source:"https://www.anthropic.com/pricing#api",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"claude-haiku-3-5",provider:"Anthropic",name:"Claude 3.5 Haiku",tier:"mid",inputPerMillion:.8,outputPerMillion:4,cacheReadPerMillion:.08,cacheWritePerMillion:1,batchDiscount:.5,quality:quality(4,4,4),source:"https://www.anthropic.com/pricing#api",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"claude-3-haiku",provider:"Anthropic",name:"Claude 3 Haiku",tier:"small",inputPerMillion:.25,outputPerMillion:1.25,cacheReadPerMillion:.03,cacheWritePerMillion:.3,batchDiscount:.5,quality:quality(3,3,3),source:"https://www.anthropic.com/pricing#api",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"gemini-2.5-pro",provider:"Google",name:"Gemini 2.5 Pro",tier:"frontier",inputPerMillion:1.25,outputPerMillion:10,cacheReadPerMillion:.125,batchDiscount:.5,quality:quality(5,5,5),source:"https://ai.google.dev/gemini-api/docs/pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"gemini-2.5-flash",provider:"Google",name:"Gemini 2.5 Flash",tier:"mid",inputPerMillion:.3,outputPerMillion:2.5,cacheReadPerMillion:.03,batchDiscount:.5,quality:quality(4,4,4),source:"https://ai.google.dev/gemini-api/docs/pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"gemini-2.0-flash-lite",provider:"Google",name:"Gemini 2.0 Flash-Lite",tier:"small",inputPerMillion:.075,outputPerMillion:.3,batchDiscount:.5,quality:quality(3,3,3),source:"https://ai.google.dev/gemini-api/docs/pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"mistral-large",provider:"Mistral",name:"Mistral Large",tier:"frontier",inputPerMillion:2,outputPerMillion:6,batchDiscount:.0,quality:quality(5,5,5),source:"https://mistral.ai/technology/#pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"mistral-small",provider:"Mistral",name:"Mistral Small",tier:"mid",inputPerMillion:.1,outputPerMillion:.3,quality:quality(4,4,4),source:"https://mistral.ai/technology/#pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"ministral-3b",provider:"Mistral",name:"Ministral 3B",tier:"small",inputPerMillion:.04,outputPerMillion:.04,batchDiscount:0,quality:quality(3,3,3),source:"https://mistral.ai/technology/#pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"deepseek-chat",provider:"DeepSeek",name:"DeepSeek V3",tier:"frontier",inputPerMillion:.27,outputPerMillion:1.1,cacheReadPerMillion:.07,batchDiscount:0,quality:quality(5,5,5),source:"https://api-docs.deepseek.com/quick_start/pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"deepseek-reasoner",provider:"DeepSeek",name:"DeepSeek R1",tier:"mid",inputPerMillion:.55,outputPerMillion:2.19,cacheReadPerMillion:.14,batchDiscount:0,quality:quality(4,4,4),source:"https://api-docs.deepseek.com/quick_start/pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"deepseek-chat-lite",provider:"DeepSeek",name:"DeepSeek low-cost route (placeholder)",tier:"small",inputPerMillion:.14,outputPerMillion:.28,batchDiscount:0,quality:quality(3,3,3),source:"https://api-docs.deepseek.com/quick_start/pricing",checked:"VERIFY MODEL ID AND PRICE"},
  {id:"codestral-latest",provider:"Mistral",name:"Codestral",tier:"small",inputPerMillion:.3,outputPerMillion:.9,batchDiscount:0,quality:quality(3,3,3),source:"https://mistral.ai/technology/#pricing",checked:"VERIFY BEFORE SUBMISSION"},
  {id:"llama-3.3-70b",provider:"Groq",name:"Llama 3.3 70B",tier:"frontier",inputPerMillion:.59,outputPerMillion:.79,batchDiscount:0,quality:quality(4,4,4),source:"https://groq.com/pricing/",checked:"VERIFY BEFORE SUBMISSION",hostedOpenWeight:true},
  {id:"llama-3.1-8b",provider:"Groq",name:"Llama 3.1 8B",tier:"mid",inputPerMillion:.05,outputPerMillion:.08,batchDiscount:0,quality:quality(3,3,3),source:"https://groq.com/pricing/",checked:"VERIFY BEFORE SUBMISSION",hostedOpenWeight:true},
  {id:"llama-3.1-1b",provider:"Together",name:"Llama 3.2 1B (hosted)",tier:"small",inputPerMillion:.04,outputPerMillion:.04,batchDiscount:0,quality:quality(2,2,2),source:"https://www.together.ai/pricing",checked:"VERIFY MODEL ID AND PRICE",hostedOpenWeight:true}
];
export const findModel = (id: string) => MODELS.find(m => m.id === id) ?? MODELS[0];
