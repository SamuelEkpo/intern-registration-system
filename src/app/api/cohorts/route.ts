import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {audit} from "@/lib/audit";import {NextResponse} from "next/server";
export async function GET(){return NextResponse.json(await db.cohort.findMany({orderBy:{intakeStart:"desc"}}))}
export async function POST(req:Request){try{const u=await requireRole("HR_ADMIN");const b=await req.json();
 const c=await db.cohort.create({data:{name:b.name,intakeStart:new Date(b.intakeStart),intakeEnd:new Date(b.intakeEnd),tracks:b.tracks||[]}});
 await audit(u.id,"COHORT_CREATED","Cohort",c.id,c.name);return NextResponse.json(c);}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
