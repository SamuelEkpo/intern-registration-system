import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {notify,retryPendingNotifications} from "@/lib/notify";import {endingSoon} from "@/lib/workflow";import {retentionCutoff,anonymisedEmail} from "@/lib/retention";import {deleteCv} from "@/lib/storage";import {audit} from "@/lib/audit";import {NextResponse} from "next/server";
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
 const expired=await db.intern.findMany({where:{status:"REJECTED",createdAt:{lt:retentionCutoff()}}});
 let anonymised=0;for(const i of expired){if(i.resumeUrl)await deleteCv(i.resumeUrl);
  await db.intern.update({where:{id:i.id},data:{name:"Deleted applicant",email:anonymisedEmail(i.id),phone:"",resumeUrl:null,portfolioUrl:null}});
  await audit(null,"RETENTION_ANONYMISED","Intern",i.id,"12-month retention").catch(()=>{});anonymised++}
 const stale=await db.intern.findMany({where:{status:"APPLIED",createdAt:{lt:new Date(Date.now()-3*864e5)}},include:{mentorAssignment:{include:{mentor:true}}}});
 let overdueReviews=0;for(const i of stale){if(i.mentorAssignment){await notify(i.mentorAssignment.mentor.email,"Overdue intern review",`Please review ${i.name} (${i.track}), applied ${i.createdAt.toDateString()}.`);overdueReviews++}}
 const retried=await retryPendingNotifications();return NextResponse.json({sent,retried,anonymised,overdueReviews});}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
