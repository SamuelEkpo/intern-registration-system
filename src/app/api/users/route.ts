import {db} from "@/lib/db";import {requireRole,hashPassword} from "@/lib/auth";import {audit} from "@/lib/audit";import {NextResponse} from "next/server";
export async function GET(){try{await requireRole("HR_ADMIN");
 return NextResponse.json(await db.user.findMany({select:{id:true,name:true,email:true,role:true}}));}catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
export async function POST(req:Request){try{const u=await requireRole("HR_ADMIN");const b=await req.json();
 const user=await db.user.create({data:{name:b.name,email:String(b.email).toLowerCase(),role:b.role,passwordHash:await hashPassword(b.password)}});
 await audit(u.id,"USER_CREATED","User",user.id,user.role);return NextResponse.json({id:user.id});}catch(e:any){return NextResponse.json({error:e.message},{status:400})}}
