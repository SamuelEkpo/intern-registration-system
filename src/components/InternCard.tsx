"use client";
import {Ring,StatusChip,stagePct,act} from "./ui";
export default function InternCard({i,role,mentors}:{i:any;role:string;mentors:any[]}){
 const staff=role==="HR_ADMIN"||role==="MENTOR"||role==="IT";
 return(<article className="card"><div className="row"><Ring pct={stagePct(i.status)}/><div className="grow">
 <h3>{i.name} <StatusChip status={i.status}/><span className="chip">{i.track}</span>
 <span className="chip">{i.cohort?.name}{i.cohort?.isDemo?" demo":""}</span>
 {i.conversionFlag&&<span className="chip">conversion pipeline</span>}</h3>
 <p className="muted">{i.email} · {i.university} · {i.course} · grad {i.graduationYear} · mentor: {i.mentorAssignment?.mentor?.name||"unassigned"}
 {i.endDate&&<> · ends {new Date(i.endDate).toDateString()}</>}</p>
 <p>Application: mentor {i.application?.mentorDecision} / HR {i.application?.hrDecision} ·
 Agreements: {i.agreements.map((a:any)=>`${a.type.replaceAll("_"," ")} ${a.signedAt?"signed":"pending"}`).join(", ")||"not generated"} ·
 Access: {i.accessGrants.map((g:any)=>`${g.system}${g.revokedAt?" revoked":g.grantedAt?" granted":" pending"}`).join(", ")||"none"}</p>
 {staff&&<div className="actions" aria-label="Staff actions">
 {role==="MENTOR"&&<button onClick={()=>act(i.id,{action:"mentorReview",decision:"APPROVED"})}>Mentor approve</button>}
 {role==="HR_ADMIN"&&<><button onClick={()=>act(i.id,{action:"hrDecide",decision:"APPROVED"})}>HR approve</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"hrDecide",decision:"REJECTED"})}>HR reject</button>
 <button onClick={()=>act(i.id,{action:"activate"})}>Activate</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"resendActivation"})}>Resend activation link</button></>}
 {i.resumeUrl&&<a className="btn ghost" href={i.resumeUrl}>Download CV (PDF)</a>}
 <button onClick={()=>{const s=prompt("Score 1-10");const n=prompt("Notes");if(s)act(i.id,{action:"evaluate",type:"MIDPOINT",score:s,notes:n})}}>Midpoint eval</button>
 <button onClick={()=>{const s=prompt("Score 1-10");const n=prompt("Notes");if(s)act(i.id,{action:"evaluate",type:"FINAL",score:s,notes:n,conversionFlag:confirm("Flag for full-time conversion?")})}}>Final eval</button>
 {role==="HR_ADMIN"&&<><button onClick={()=>act(i.id,{action:"complete"})}>Complete + offboard</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"terminate"})}>Terminate</button></>}</div>}
 {role==="HR_ADMIN"&&mentors.length>0&&<div className="actions">{mentors.map(m=>
 <button className="ghost" key={m.id} onClick={()=>act(i.id,{action:"assignMentor",mentorId:m.id,team:prompt("Team")||"Engineering"})}>Assign mentor: {m.name}</button>)}</div>}
 {(role==="HR_ADMIN"||role==="IT")&&i.accessGrants.length>0&&<div className="actions">{i.accessGrants.map((g:any)=>
 <span key={g.id}><button className="ghost" onClick={()=>act(i.id,{action:"grantAccess",system:g.system})}>Grant {g.system}</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"revokeAccess",system:g.system})}>Revoke {g.system}</button></span>)}</div>}
 <div className="actions" aria-label="Intern actions">
 {i.agreements.filter((a:any)=>!a.signedAt).map((a:any)=>
 <button key={a.id} onClick={()=>{const s=prompt("Type your full name to e-sign "+a.type);if(s)act(i.id,{action:"sign",type:a.type,signatureName:s})}}>Sign {a.type.replaceAll("_"," ")}</button>)}
 <button className="ghost" onClick={()=>act(i.id,{action:"attendance",type:"check-in"})}>Daily check-in</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"attendance",type:"leave"})}>Request leave</button>
 <button className="ghost" onClick={()=>{const n=prompt("Weekly check-in notes");const p=prompt("Project/board URL (GitHub Projects/Jira)")||"";if(n)act(i.id,{action:"checkin",notes:n,projectUrl:p})}}>Weekly check-in</button>
 <button className="ghost" onClick={()=>{const t=prompt("Exit survey");if(t)act(i.id,{action:"exitSurvey",text:t})}}>Exit survey</button></div>
 </div></div></article>);}
