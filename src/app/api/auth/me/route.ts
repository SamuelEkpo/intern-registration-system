import {currentUser} from "@/lib/auth";import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export async function GET(){const u=await currentUser();
 if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 return NextResponse.json(u);}
