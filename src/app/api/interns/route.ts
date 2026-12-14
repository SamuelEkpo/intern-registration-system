import {db} from "@/lib/db";import {requireRole,currentUser} from "@/lib/auth";import {NextResponse} from "next/server";
export async function GET(req:Request){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const q=new URL(req.url).searchParams;const where:any={};
 if(q.get("status"))where.status=q.get("status");if(q.get("track"))where.track=q.get("track");
 if(q.get("university"))where.university={contains:q.get("university")!,mode:"insensitive"};
 if(u.role==="MENTOR")where.mentorAssignment={mentorId:u.id};
 if(u.role==="INTERN")where.email=u.email;
 const interns=await db.intern.findMany({where,include:{cohort:true,application:true,mentorAssignment:{include:{mentor:{select:{name:true,email:true}}}},agreements:true,accessGrants:true,evaluations:true},orderBy:{createdAt:"desc"}});
 return NextResponse.json(interns);}
