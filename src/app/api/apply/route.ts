import {db} from "@/lib/db";import {audit} from "@/lib/audit";import {notify} from "@/lib/notify";import {NextResponse} from "next/server";
import {writeFile,mkdir} from "fs/promises";import path from "path";
export async function POST(req:Request){const f=await req.formData();
 const get=(k:string)=>String(f.get(k)||"").trim();
 const cohort=await db.cohort.findFirst({where:{id:get("cohortId")}})||await db.cohort.findFirst({orderBy:{intakeStart:"desc"}});
 if(!cohort)return NextResponse.json({error:"No cohort is open yet"},{status:400});
 let resumeUrl:string|null=null;const cv=f.get("cv") as File|null;
 if(cv&&cv.size>0){if(cv.size>5*1024*1024)return NextResponse.json({error:"CV must be under 5MB"},{status:400});
  const dir=path.join(process.cwd(),"uploads");await mkdir(dir,{recursive:true});
  const name=Date.now()+"-"+cv.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  await writeFile(path.join(dir,name),Buffer.from(await cv.arrayBuffer()));resumeUrl="/uploads/"+name;}
 try{const intern=await db.intern.create({data:{name:get("name"),email:get("email").toLowerCase(),phone:get("phone"),university:get("university"),course:get("course"),graduationYear:Number(get("graduationYear")),portfolioUrl:get("portfolioUrl")||null,track:get("track"),durationMonths:Number(get("durationMonths")||3),cohortId:cohort.id,resumeUrl,application:{create:{}}}});
 await audit(null,"APPLICATION_SUBMITTED","Intern",intern.id,intern.email);
 await notify(intern.email,"Application received",`Hi ${intern.name}, your application for the ${cohort.name} cohort (${intern.track}) was received.`);
 return NextResponse.json({ok:true,id:intern.id});}catch(e:any){return NextResponse.json({error:e.code==="P2002"?"An application with this email already exists":"Application failed"},{status:400})}}
