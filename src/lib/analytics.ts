export type InternLike={status:string;track:string;cohort?:{name:string}|null;createdAt?:Date|string;evaluations?:{score:number;type:string}[];conversionFlag?:boolean;mentorAssignment?:any};
export function summarise(interns:InternLike[]){
 const by=(fn:(i:InternLike)=>string)=>Object.entries(interns.reduce((a:any,i)=>{const k=fn(i);a[k]=(a[k]||0)+1;return a},{})).map(([name,count])=>({name,count:count as number})).sort((a,b)=>b.count-a.count);
 const scores=interns.flatMap(i=>i.evaluations||[]);
 const completed=interns.filter(i=>i.status==="COMPLETED").length;
 const decided=interns.filter(i=>["APPROVED","ONBOARDED","ACTIVE","COMPLETED","REJECTED"].includes(i.status)).length;
 return {total:interns.length,byStatus:by(i=>i.status),byTrack:by(i=>i.track),byCohort:by(i=>i.cohort?.name||"—"),
  completionRate:interns.length?Math.round(completed/interns.length*100):0,
  approvalRate:decided?Math.round(interns.filter(i=>i.status!=="REJECTED"&&decided).length/Math.max(decided,1)*100):0,
  avgScore:scores.length?Math.round(scores.reduce((a,e)=>a+e.score,0)/scores.length*10)/10:null,
  retained:interns.filter(i=>i.conversionFlag).length,
  unassigned:interns.filter(i=>!i.mentorAssignment&&["APPLIED","APPROVED"].includes(i.status)).length};}
export function toCsv(rows:Record<string,any>[]){if(!rows.length)return "";const h=Object.keys(rows[0]);
 const esc=(v:any)=>`"${String(v??"").replaceAll('"','""')}"`;return [h.join(","),...rows.map(r=>h.map(k=>esc(r[k])).join(","))].join("\n")}
export function aiDraft(kind:string,i:any){ // deterministic assistant, human review required — no external AI, no scoring
 if(kind==="feedback")return `Draft feedback for ${i.name} (${i.track}): strengths observed in submitted work; next focus: consistent weekly submissions and check-ins. Mentor: edit with specific examples before sending.`;
 return `Application summary: ${i.name}, ${i.course||""} at ${i.university||""}, applying for ${i.track}. Status ${i.status}. Review CV and portfolio before any decision — this summary makes no recommendation.`;}
