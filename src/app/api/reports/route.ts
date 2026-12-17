import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { intakeSchema } from "@/lib/schema";

export const runtime="nodejs";
export async function POST(req:NextRequest){
 const body=await req.json().catch(()=>null);
 if(!body||typeof body.email!=="string"||!body.email.includes("@")||body.email.length>254)
  return NextResponse.json({error:"A valid email is required."},{status:400});
 const lines=intakeSchema.safeParse({lines:body.lines});
 if(!lines.success) return NextResponse.json({error:"Invalid workload data."},{status:400});
 const id=randomUUID();
 const report={...body.report,lines:body.report?.lines}; // public report deliberately excludes lead details
 const record={id,email:body.email,company:typeof body.company==="string"?body.company.slice(0,120):null,workloads:lines.data.lines,report};
 const url=`${process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000"}/report/${id}`;
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)
  return NextResponse.json({error:"Report storage is not configured. Add Supabase environment variables and run supabase/schema.sql."},{status:503});
 try{
  const db=await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports`,{method:"POST",headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({id,email:record.email,company:record.company,workloads:record.workloads,report:record.report})});
  if(!db.ok) throw new Error("Database insert failed");
  if(process.env.RESEND_API_KEY){
   await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.EMAIL_FROM||"Meterline Demo <onboarding@resend.dev>",to:[record.email],subject:"Your LLM cost report",html:`<p>Your report is ready:</p><p><a href="${url}">${url}</a></p>`})});
  }
  return NextResponse.json({url});
 }catch{return NextResponse.json({error:"Could not save report. Check Supabase configuration."},{status:502});}
}
