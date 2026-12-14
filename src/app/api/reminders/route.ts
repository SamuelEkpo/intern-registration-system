import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {notify} from "@/lib/notify";import {endingSoon} from "@/lib/workflow";import {NextResponse} from "next/server";
// Call from cron (Render Cron Job) with an HR session, or wire CRON_SECRET later.
export async function POST(){try{await requireRole("HR_ADMIN");
 const interns=await db.intern.findMany({where:{status:{in:["ACTIVE","ONBOARDED","APPROVED"]}},include:{agreements:true,evaluations:true}});
 let sent=0;for(const i of interns){
  if(endingSoon(i.endDate)){await notify(i.email,"Internship ending soon",`Hi ${i.name}, your internship ends ${i.endDate?.toDateString()}.`);sent++}
  if(i.agreements.some(a=>!a.signedAt)){await notify(i.email,"Outstanding documents","Please sign your outstanding agreements.");sent++}
  if(i.status==="ACTIVE"&&!i.evaluations.some(e=>e.type==="FINAL")){/* pending eval noted for mentor via dashboard */}}
 return NextResponse.json({sent});}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
