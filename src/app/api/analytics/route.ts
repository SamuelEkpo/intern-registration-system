import {db} from "@/lib/db";import {requireRole} from "@/lib/auth";import {summarise,toCsv,aiDraft} from "@/lib/analytics";import {audit} from "@/lib/audit";import {NextResponse} from "next/server";
export async function GET(req:Request){try{const u=await requireRole("HR_ADMIN");
 const interns=await db.intern.findMany({include:{cohort:true,evaluations:true,mentorAssignment:true},orderBy:{createdAt:"desc"}});
 const url=new URL(req.url);
 if(url.searchParams.get("format")==="csv"){await audit(u.id,"ANALYTICS_EXPORT","Intern","all",`${interns.length} rows`).catch(()=>{});
  const csv=toCsv(interns.map(i=>({reference:i.reference||"",name:i.name,email:i.email,track:i.track,cohort:i.cohort.name,status:i.status,createdAt:i.createdAt.toISOString(),conversionFlag:i.conversionFlag})));
  return new NextResponse(csv,{headers:{"content-type":"text/csv","content-disposition":"attachment; filename=intern-analytics.csv"}})}
 const draftId=url.searchParams.get("draft");const target=interns.find(i=>i.id===draftId);
 return NextResponse.json({summary:summarise(interns as any),draft:target?aiDraft(url.searchParams.get("kind")||"summary",target):null,
  interns:interns.map(i=>({id:i.id,name:i.name,track:i.track,status:i.status}))});}
 catch{return NextResponse.json({error:"UNAUTHORIZED"},{status:403})}}
