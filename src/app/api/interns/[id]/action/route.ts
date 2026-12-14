import {db} from "@/lib/db";import {currentUser,hashPassword} from "@/lib/auth";import {audit} from "@/lib/audit";import {notify} from "@/lib/notify";
import {assertTransition,agreementBody,completionLetter} from "@/lib/workflow";import {NextResponse} from "next/server";
const SYSTEMS=["EMAIL","GITHUB","SLACK","VPN","EQUIPMENT","WIKI"] as const;
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;
 const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const b=await req.json();const intern=await db.intern.findUnique({where:{id},include:{application:true,agreements:true,accessGrants:true,mentorAssignment:true}});
 if(!intern)return NextResponse.json({error:"Not found"},{status:404});
 const isHR=u.role==="HR_ADMIN",isMentor=u.role==="MENTOR"&&intern.mentorAssignment?.mentorId===u.id,isSelf=u.role==="INTERN"&&intern.email===u.email,isIT=u.role==="IT";
 try{
 switch(b.action){
  case "mentorReview": if(!(isHR||u.role==="MENTOR"))throw new Error("UNAUTHORIZED");
   await db.application.update({where:{internId:id},data:{mentorDecision:b.decision,mentorDecidedBy:u.id,mentorDecidedAt:new Date()}});break;
  case "hrDecide": if(!isHR)throw new Error("UNAUTHORIZED");
   await db.application.update({where:{internId:id},data:{hrDecision:b.decision,hrDecidedBy:u.id,hrDecidedAt:new Date()}});
   if(b.decision==="APPROVED"){assertTransition(intern.status,"APPROVED");
    const start=new Date();const end=new Date(start);end.setMonth(end.getMonth()+intern.durationMonths);
    await db.intern.update({where:{id},data:{status:"APPROVED",startDate:start,endDate:end,eligibilityNotes:b.eligibilityNotes||null}});
    for(const t of ["INTERNSHIP_AGREEMENT","NDA","IP_ASSIGNMENT"] as const)
     await db.agreement.upsert({where:{internId_type:{internId:id,type:t}},create:{internId:id,type:t,body:agreementBody(t,intern.name)},update:{}});
    if(!intern.userId){const temp=Math.random().toString(36).slice(2,10);
     const user=await db.user.create({data:{name:intern.name,email:intern.email,role:"INTERN",passwordHash:await hashPassword(temp)}});
     await db.intern.update({where:{id},data:{userId:user.id}});
     await notify(intern.email,"Internship approved — sign your agreements",`Hi ${intern.name}, you are approved. Log in with ${intern.email} and temporary password ${temp}, then sign your agreement, NDA and IP assignment.`);}
   } else {assertTransition(intern.status,"REJECTED");await db.intern.update({where:{id},data:{status:"REJECTED"}});}break;
  case "sign": if(!isSelf)throw new Error("UNAUTHORIZED");
   await db.agreement.update({where:{internId_type:{internId:id,type:b.type}},data:{signedAt:new Date(),signatureName:b.signatureName}});
   const all=await db.agreement.findMany({where:{internId:id}});
   if(all.length===3&&all.every(a=>a.signedAt)&&intern.status==="APPROVED"){assertTransition("APPROVED","ONBOARDED");
    await db.intern.update({where:{id},data:{status:"ONBOARDED"}});
    for(const s of SYSTEMS)await db.accessGrant.upsert({where:{internId_system:{internId:id,system:s}},create:{internId:id,system:s},update:{}});}break;
  case "grantAccess": if(!(isHR||isIT))throw new Error("UNAUTHORIZED");
   await db.accessGrant.update({where:{internId_system:{internId:id,system:b.system}},data:{grantedAt:new Date(),grantedBy:u.id,revokedAt:null}});break;
  case "revokeAccess": if(!(isHR||isIT))throw new Error("UNAUTHORIZED");
   await db.accessGrant.update({where:{internId_system:{internId:id,system:b.system}},data:{revokedAt:new Date(),revokedBy:u.id}});break;
  case "assignMentor": if(!isHR)throw new Error("UNAUTHORIZED");
   await db.mentorAssignment.upsert({where:{internId:id},create:{internId:id,mentorId:b.mentorId,team:b.team||"Engineering"},update:{mentorId:b.mentorId,team:b.team||"Engineering"}});break;
  case "activate": if(!isHR)throw new Error("UNAUTHORIZED");assertTransition(intern.status,"ACTIVE");
   await db.intern.update({where:{id},data:{status:"ACTIVE"}});break;
  case "evaluate": if(!(isHR||isMentor))throw new Error("UNAUTHORIZED");
   await db.evaluation.create({data:{internId:id,type:b.type,score:Number(b.score),notes:b.notes,submittedById:u.id}});
   if(b.conversionFlag)await db.intern.update({where:{id},data:{conversionFlag:true}});break;
  case "checkin": if(!isSelf)throw new Error("UNAUTHORIZED");
   await db.weeklyCheckIn.create({data:{internId:id,weekOf:new Date(),notes:b.notes,projectUrl:b.projectUrl||null}});break;
  case "attendance": if(!isSelf)throw new Error("UNAUTHORIZED");
   await db.attendanceEntry.create({data:{internId:id,date:new Date(),type:b.type}});break;
  case "complete": if(!isHR)throw new Error("UNAUTHORIZED");assertTransition(intern.status,"COMPLETED");
   await db.intern.update({where:{id},data:{status:"COMPLETED"}});
   await db.accessGrant.updateMany({where:{internId:id,revokedAt:null},data:{revokedAt:new Date(),revokedBy:u.id}});
   await notify(intern.email,"Internship completed",completionLetter(intern.name,intern.track)+"\n\nPlease complete the exit survey in your dashboard.");break;
  case "terminate": if(!isHR)throw new Error("UNAUTHORIZED");assertTransition(intern.status,"TERMINATED");
   await db.intern.update({where:{id},data:{status:"TERMINATED"}});
   await db.accessGrant.updateMany({where:{internId:id,revokedAt:null},data:{revokedAt:new Date(),revokedBy:u.id}});break;
  case "exitSurvey": if(!isSelf)throw new Error("UNAUTHORIZED");
   await db.intern.update({where:{id},data:{exitSurvey:b.text}});break;
  default: return NextResponse.json({error:"Unknown action"},{status:400});
 }
 await audit(u.id,String(b.action).toUpperCase(),"Intern",id,JSON.stringify(b).slice(0,300));
 return NextResponse.json({ok:true});
 }catch(e:any){return NextResponse.json({error:e.message},{status:e.message==="UNAUTHORIZED"?403:400})}}
