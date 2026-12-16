import {db} from "@/lib/db";import {currentUser} from "@/lib/auth";import {NextResponse} from "next/server";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const {id}=await params;
 const i=await db.intern.findUnique({where:{id},include:{cohort:true,application:true,
  mentorAssignment:{include:{mentor:{select:{name:true,email:true}}}},
  agreements:true,accessGrants:true,evaluations:{include:{submittedBy:{select:{name:true}}}},
  attendance:{orderBy:{date:"desc"}},checkIns:{orderBy:{createdAt:"desc"}},taskSubmissions:{orderBy:{createdAt:"desc"}},projectAssignments:{orderBy:{createdAt:"desc"}},certificate:true,weeklyTasks:{orderBy:{createdAt:'desc'}}}});
 if(!i)return NextResponse.json({error:"Not found"},{status:404});
 const allowed=u.role==="HR_ADMIN"||u.role==="IT"||
  (u.role==="MENTOR"&&i.mentorAssignment?.mentorId===u.id)||
  (u.role==="INTERN"&&i.email===u.email);
 if(!allowed)return NextResponse.json({error:"FORBIDDEN"},{status:403});
 const activity=u.role==="HR_ADMIN"?await db.auditLog.findMany({
  where:{entityId:id},orderBy:{createdAt:"desc"},take:100,
  include:{actor:{select:{name:true,role:true}}}}):[];
 return NextResponse.json({...i,resumeUrl:i.resumeUrl?`/api/interns/${i.id}/cv`:null,activity});}
