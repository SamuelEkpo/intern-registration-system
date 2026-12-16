import {db} from "@/lib/db";import {currentUser} from "@/lib/auth";import {NextResponse} from "next/server";
import {requiredString,optionalString,httpUrl,ValidationError} from "@/lib/validate";
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 return NextResponse.json(await db.learningResource.findMany({orderBy:{createdAt:"desc"}}));}
export async function POST(req:Request){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 if(!["HR_ADMIN","MENTOR"].includes(u.role))return NextResponse.json({error:"FORBIDDEN"},{status:403});
 try{const b=await req.json();const url=httpUrl(b.url,"Resource URL");if(!url)throw new ValidationError("Resource URL is required");
  const r=await db.learningResource.create({data:{title:requiredString(b.title,"Title",160),
   description:requiredString(b.description,"Description",1000),url,track:optionalString(b.track,"Track",80),createdBy:u.id}});
  return NextResponse.json(r);}catch(e:any){return NextResponse.json({error:e.message},{status:400});}}
