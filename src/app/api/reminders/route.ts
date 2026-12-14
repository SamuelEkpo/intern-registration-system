import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {notify,retryPendingNotifications} from "@/lib/notify";import {endingSoon} from "@/lib/workflow";import {NextResponse} from "next/server";
// Called daily by GitHub Actions (.github/workflows/reminders.yml) with CRON_SECRET, or manually by HR from the dashboard.
import {timingSafeEqual} from "crypto";
function cronOk(req:Request){const secret=process.env.CRON_SECRET;if(!secret)return false;
 const given=req.headers.get("x-cron-secret")||(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
 const a=Buffer.from(given),b=Buffer.from(secret);return a.length===b.length&&timingSafeEqual(a,b)}
export async function POST(req:Request){try{if(!cronOk(req))await requireRole("HR_ADMIN");
 const interns=await db.intern.findMany({where:{status:{in:["ACTIVE","ONBOARDED","APPROVED"]}},include:{agreements:true,evaluations:true}});
 let sent=0;for(const i of interns){
  if(endingSoon(i.endDate)){await notify(i.email,"Internship ending soon",`Hi ${i.name}, your internship ends ${i.endDate?.toDateString()}.`);sent++}
  if(i.agreements.some(a=>!a.signedAt)){await notify(i.email,"Outstanding documents","Please sign your outstanding agreements.");sent++}
  if(i.status==="ACTIVE"&&!i.evaluations.some(e=>e.type==="FINAL")){/* pending eval noted for mentor via dashboard */}}
 const retried=await retryPendingNotifications();return NextResponse.json({sent,retried});}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
