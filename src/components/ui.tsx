export const STAGES=["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED"];
export const stagePct=(st:string)=>Math.round(100*Math.max(0,STAGES.indexOf(st)+1)/STAGES.length);
export function Kpi({value,label}:{value:any;label:string}){
 return <div className="kpi"><b>{value}</b><span>{label}</span></div>;}
export function Ring({pct}:{pct:number}){
 return <div className="ring" style={{"--p":pct} as any} role="img" aria-label={`Progress ${pct} percent`}><b>{pct}%</b></div>;}
export function StatusChip({status}:{status:string}){
 return <span className={`chip chip-${status.toLowerCase()}`}>{status.replaceAll("_"," ")}</span>;}
export async function act(id:string,body:any,success?:string){
 const r=await fetch(`/api/interns/${id}/action`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok){alert(d.error||"Action failed");return false;}
 if(success)alert(success);location.reload();return true;}
export const LIFECYCLE=["Application submitted","Mentor review","HR approval","Account activation","Agreement signing","Onboarding","Active internship","Final evaluation","Completion & offboarding"];
export function lifecycleIndex(i:any):number{
 if(i.status==="COMPLETED")return 8;
 if(i.evaluations?.some((e:any)=>e.type==="FINAL"))return 7;
 if(i.status==="ACTIVE")return 6;
 if(i.status==="ONBOARDED")return 5;
 if(i.agreements?.length&&i.agreements.every((a:any)=>a.signedAt))return 5;
 if(i.agreements?.length)return 4;
 if(i.status==="APPROVED")return 3;
 if(i.application?.mentorDecision==="APPROVED")return 2;
 if(i.application?.mentorDecision&&i.application.mentorDecision!=="PENDING")return 2;
 return 1;}
export function nextAction(i:any):string{
 if(i.status==="REJECTED")return "Application rejected — no further action.";
 if(i.status==="TERMINATED")return "Internship terminated — access should be revoked.";
 if(i.status==="COMPLETED")return "Completed — completion letter and offboarding done.";
 if(i.status==="APPLIED"&&i.application?.mentorDecision!=="APPROVED")
  return i.mentorAssignment?"Next: assigned mentor reviews the application.":"Next: HR assigns a mentor, then mentor review.";
 if(i.status==="APPLIED")return "Next: HR confirms approval.";
 if(i.status==="APPROVED"&&!i.agreements?.length)return "Next: agreements are generated on approval; intern activates account.";
 if(i.status==="APPROVED")return "Next: intern activates account and e-signs agreements.";
 if(i.status==="ONBOARDED")return "Next: IT/HR grants access, then activate the internship.";
 if(i.status==="ACTIVE"&&!i.evaluations?.some((e:any)=>e.type==="FINAL"))return "Next: weekly check-ins, midpoint and final evaluations.";
 return "Next: completion and offboarding.";}
export function Lifecycle({i}:{i:any}){const cur=lifecycleIndex(i);
 return <ol className="lifecycle" aria-label="Internship lifecycle">{LIFECYCLE.map((s,n)=>
 <li key={s} className={n<cur?"done":n===cur?"now":""} aria-current={n===cur?"step":undefined}>{s}</li>)}</ol>;}
