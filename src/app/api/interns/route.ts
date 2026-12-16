import {db} from "@/lib/db";import {requireRole,currentUser} from "@/lib/auth";import {NextResponse} from "next/server";import {TRACKS} from "@/lib/workflow";
export async function GET(req:Request){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const q=new URL(req.url).searchParams;const where:any={};
 const STATUSES=["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED","TERMINATED","REJECTED"];
 if(q.get("status")){if(!STATUSES.includes(q.get("status")!))return NextResponse.json({error:"Invalid status filter"},{status:400});where.status=q.get("status")}
 if(q.get("track")){if(!TRACKS.includes(q.get("track")!))return NextResponse.json({error:"Invalid track filter"},{status:400});where.track=q.get("track")}
 if(q.get("university"))where.university={contains:q.get("university")!,mode:"insensitive"};
 if(u.role==="MENTOR")where.mentorAssignment={mentorId:u.id};
 if(u.role==="INTERN")where.email=u.email;
 const interns=await db.intern.findMany({where,include:{cohort:true,application:true,mentorAssignment:{include:{mentor:{select:{name:true,email:true}}}},agreements:true,accessGrants:true,evaluations:true,attendance:{orderBy:{date:'desc'}},checkIns:{orderBy:{createdAt:'desc'}},taskSubmissions:{orderBy:{createdAt:'desc'}},projectAssignments:{orderBy:{createdAt:'desc'}},certificate:true,weeklyTasks:{orderBy:{createdAt:'desc'}}},orderBy:{createdAt:"desc"}});
 return NextResponse.json(interns.map(i=>({...i,resumeUrl:i.resumeUrl?`/api/interns/${i.id}/cv`:null})));}
