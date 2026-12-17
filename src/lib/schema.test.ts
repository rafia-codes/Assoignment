import {describe,it,expect} from "vitest";
import {intakeSchema} from "./schema";
const valid={lines:[{id:"x",name:"Chat",provider:"OpenAI",modelId:"gpt-4.1",requestsPerMonth:100,inputTokens:10,outputTokens:5,task:"chat",quality:"good-enough",repeatedInputPct:20,batchPct:0}]};
describe("AI output schema",()=>{
 it("accepts valid structured workload",()=>expect(intakeSchema.safeParse(valid).success).toBe(true));
 it("rejects invalid task",()=>expect(intakeSchema.safeParse({lines:[{...valid.lines[0],task:"make stuff"}]}).success).toBe(false));
 it("rejects out-of-range repeated input",()=>expect(intakeSchema.safeParse({lines:[{...valid.lines[0],repeatedInputPct:140}]}).success).toBe(false));
});
