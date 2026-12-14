import {db} from "@/lib/db";import {verifyPassword,createSession} from "@/lib/auth";import {NextResponse} from "next/server";
export async function POST(req:Request){const {email,password}=await req.json();
 const user=await db.user.findUnique({where:{email:String(email).toLowerCase()}});
 if(!user||!(await verifyPassword(password,user.passwordHash)))return NextResponse.json({error:"Invalid email or password"},{status:401});
 await createSession(user);return NextResponse.json({role:user.role,name:user.name});}
