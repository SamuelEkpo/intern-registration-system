import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {NextResponse} from "next/server";
export async function GET(){try{await requireRole("HR_ADMIN");return NextResponse.json(await db.auditLog.findMany({orderBy:{createdAt:"desc"},take:200,include:{actor:{select:{name:true,email:true,role:true}}}}))}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
