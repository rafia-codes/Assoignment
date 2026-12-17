import { describe,it,expect } from "vitest";
import { calculateLine,calculateReport } from "./cost-engine";
import { WorkloadLine } from "./types";
const base:WorkloadLine={id:"a",name:"test",provider:"OpenAI",modelId:"gpt-4.1",requestsPerMonth:100000,inputTokens:1000,outputTokens:500,task:"classification",quality:"good-enough",repeatedInputPct:0,batchPct:0};
describe("cost engine",()=>{
 it("calculates token spend",()=>{const r=calculateLine({...base,quality:"frontier"});expect(r.currentCost).toBeCloseTo(600);});
 it("does not spend more after optimization",()=>{const r=calculateLine(base);expect(r.optimizedCost).toBeLessThanOrEqual(r.currentCost);});
 it("keeps frontier model when required",()=>{const r=calculateLine({...base,quality:"frontier"});expect(r.recommendedModel.id).toBe(base.modelId);});
 it("applies caching only when repeated prefix exists",()=>{const a=calculateLine(base),b=calculateLine({...base,repeatedInputPct:50});expect(b.levers.caching).toBeGreaterThan(a.levers.caching);});
 it("applies batch savings only to eligible share",()=>{const a=calculateLine(base),b=calculateLine({...base,batchPct:50});expect(b.levers.batch).toBeGreaterThan(a.levers.batch);});
 it("applies routing only to easy task types",()=>{const a=calculateLine({...base,task:"chat"}),b=calculateLine({...base,task:"classification"});expect(a.levers.routing).toBe(0);expect(b.levers.routing).toBeGreaterThan(0);});
 it("sequential levers do not exceed total spend",()=>{const r=calculateLine({...base,repeatedInputPct:100,batchPct:100});const total=Object.values(r.levers).reduce((s,n)=>s+n,0);expect(total).toBeLessThanOrEqual(r.currentCost+0.000001);});
 it("aggregates multiple workloads",()=>{const r=calculateReport([base,{...base,id:"b"}]);expect(r.lines).toHaveLength(2);expect(r.currentMonthly).toBeCloseTo(r.lines.reduce((s,x)=>s+x.currentCost,0));});
});
