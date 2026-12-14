export const STAGES=["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED"];
export const stagePct=(st:string)=>Math.round(100*Math.max(0,STAGES.indexOf(st)+1)/STAGES.length);
export function Kpi({value,label}:{value:any;label:string}){
 return <div className="kpi"><b>{value}</b><span>{label}</span></div>;}
export function Ring({pct}:{pct:number}){
 return <div className="ring" style={{"--p":pct} as any} role="img" aria-label={`Progress ${pct} percent`}><b>{pct}%</b></div>;}
export function StatusChip({status}:{status:string}){
 return <span className={`chip chip-${status.toLowerCase()}`}>{status.replaceAll("_"," ")}</span>;}
export async function act(id:string,body:any){
 const r=await fetch(`/api/interns/${id}/action`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok)alert(d.error||"Action failed");location.reload();}
