"use client";import {useEffect,useState,use} from "react";
import {act,StatusChip,Lifecycle,nextAction,Ring,stagePct} from "@/components/ui";
import {useMe} from "@/components/DashShell";
const TABS=["Overview","Application","Documents","Agreements","Attendance","Performance","Access","Activity"];
export default function Profile({params}:{params:Promise<{id:string}>}){
 const {id}=use(params);const me=useMe();const [i,setI]=useState<any>(null);
 const [tab,setTab]=useState("Overview");const [users,setUsers]=useState<any[]>([]);
 const [err,setErr]=useState("");const [mentorId,setMentorId]=useState("");
 const [team,setTeam]=useState("Engineering");const [overrideReason,setOverrideReason]=useState("HR reviewed directly; mentor assigned in same step");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{fetch(`/api/interns/${id}`).then(async r=>{
   if(r.ok)setI(await r.json());else setErr(r.status===403?"You do not have access to this profile.":"Profile not found.")});
  fetch("/api/users").then(r=>r.ok?r.json():[]).then(setUsers)},[id]);
 if(err)return(<><h1>Intern profile</h1><div className="card"><p>{err}</p></div></>);
 if(!i)return(<><h1>Intern profile</h1><p className="muted">Loading…</p></>);
 const role=me?.role||"";const mentors=users.filter(u=>u.role==="MENTOR");
 const own=role==="INTERN";
 const selectedMentor=mentorId||i.mentorAssignment?.mentorId||mentors[0]?.id||"";
 const mentorApproved=i.application?.mentorDecision==="APPROVED";
 return(<><p className="meta"><a href="/dashboard/interns">← People directory</a></p>
 <div className="row"><Ring pct={stagePct(i.status)}/><div className="grow">
 <h1>{i.name}</h1><p><StatusChip status={i.status}/><span className="chip">{i.track}</span>
 <span className="chip">{i.cohort?.name}</span>
 {i.conversionFlag&&<span className="chip">conversion pipeline</span>}</p>
 <p className="meta">{i.email} · {i.phone} · {i.university} · {i.course} · grad {i.graduationYear}
 · mentor: {i.mentorAssignment?.mentor?.name||"unassigned"}
 {i.endDate&&<> · ends {new Date(i.endDate).toDateString()}</>}</p></div></div>
 <Lifecycle i={i}/><p className="next-action">{nextAction(i)}</p>{msg&&<p className="card" role="status">{msg}</p>}
 <div className="tabs" role="tablist" aria-label="Profile sections">
 {TABS.map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div>

 {tab==="Overview"&&<div className="card"><h3>Overview</h3>
 <p>Duration: {i.durationMonths} months{i.startDate&&<> · {new Date(i.startDate).toDateString()} → {i.endDate?new Date(i.endDate).toDateString():""}</>}</p>
 <p>Mentor decision: <b>{i.application?.mentorDecision||"—"}</b> · HR decision: <b>{i.application?.hrDecision||"—"}</b></p>
 {role==="MENTOR"&&i.status==="APPLIED"&&<p>
  <button onClick={()=>act(i.id,{action:"mentorReview",decision:"APPROVED"},"Mentor approval recorded. HR can now approve.")}>Mentor approve</button>
  <button className="danger" onClick={()=>act(i.id,{action:"mentorReview",decision:"REJECTED"})}>Mentor reject</button></p>}
 {role==="HR_ADMIN"&&<><h3>1 · Mentor assignment</h3>
 {mentors.length===0?<p className="muted">No mentor accounts yet — create one under Users & roles, then assign them here.</p>:<>
 <p className="muted">Order: assign a mentor first, the mentor reviews, then HR approves.
 {i.mentorAssignment?<> Currently assigned: <b>{i.mentorAssignment.mentor?.name}</b> ({i.mentorAssignment.team}).</>:" No mentor assigned yet."}</p>
 <p><label>Mentor <select aria-label="Mentor" value={selectedMentor}
   onChange={e=>setMentorId(e.target.value)}>
  {mentors.map(m=><option key={m.id} value={m.id}>{m.name}{m.activationPending?" (activation pending — cannot sign in yet)":""}</option>)}
 </select></label>{" "}
 <label>Team <input aria-label="Team" value={team} onChange={e=>setTeam(e.target.value)}/></label>{" "}
 <button className="ghost" disabled={!selectedMentor||["REJECTED","COMPLETED","TERMINATED"].includes(i.status)}
  onClick={()=>act(i.id,{action:"assignMentor",mentorId:selectedMentor,team:team||"Engineering"},
   "Mentor assigned. They have been notified to review.")}>Assign mentor</button></p></>}
 <h3>2 · HR decision</h3>
 {i.status!=="APPLIED"?<p className="muted">Application already decided (status {i.status}).</p>:<>
 {!mentorApproved&&<><p className="muted">{i.mentorAssignment
   ?"The assigned mentor has not approved yet. HR approval normally follows mentor review — if the mentor cannot review yet (e.g. activation pending), approve with an override and a recorded reason."
   :"No mentor assigned yet. Assign one above and wait for their review, or approve now with an override — the selected mentor is assigned in the same step."}</p>
 <p><label>Override reason <input aria-label="Override reason" value={overrideReason}
   placeholder="Reason recorded in audit log"
   onChange={e=>setOverrideReason(e.target.value)} style={{minWidth:"min(320px,100%)"}}/></label></p></>}
 <p>
  <button disabled={busy||(!mentorApproved&&!selectedMentor)} onClick={async()=>{setBusy(true);setMsg("Approving and assigning mentor…");
    const ok=await act(i.id,mentorApproved?{action:"hrDecide",decision:"APPROVED",mentorId:selectedMentor||undefined,team:team||"Engineering"}
      :{action:"hrDecide",decision:"APPROVED",override:true,overrideReason:overrideReason.trim()||"HR reviewed directly; mentor assigned in same step",
         mentorId:selectedMentor||undefined,team:team||"Engineering"},
      "Approved. Mentor assigned and activation link sent to the intern.");
    if(!ok){setBusy(false);setMsg("Approval failed — see the error above and try again. If no mentor is selected, pick one in step 1 first.");}}}>
   {busy?"Working…":mentorApproved?"HR approve + assign mentor":"Approve + assign mentor (HR override)"}</button>
  <button className="danger" onClick={()=>act(i.id,{action:"hrDecide",decision:"REJECTED"})}>HR reject</button></p></>}
 <p>
  {i.status==="ONBOARDED"&&<button className="ghost" onClick={()=>act(i.id,{action:"activate"})}>Activate internship</button>}
  {i.userId&&<button className="ghost" onClick={()=>act(i.id,{action:"resendActivation"})}>Resend activation link</button>}
  {i.status==="ACTIVE"&&<button className="ghost" onClick={()=>act(i.id,{action:"complete"})}>Complete + offboard</button>}
  {["APPROVED","ONBOARDED","ACTIVE"].includes(i.status)&&
   <button className="danger" onClick={()=>act(i.id,{action:"terminate"})}>Terminate</button>}</p></>}
 {(role==="HR_ADMIN"||role==="MENTOR")&&<p><button className="ghost" onClick={()=>{const title=prompt("Project title")||"";const description=prompt("Project description")||"";const dueDate=prompt("Due date YYYY-MM-DD (optional)")||"";if(title&&description)act(i.id,{action:"assignProject",title,description,dueDate})}}>Assign project</button></p>}
 </div>}

 {tab==="Application"&&<div className="card"><h3>Application</h3>
 <p>Submitted {i.application?new Date(i.application.submittedAt).toLocaleString():"—"}</p>
 <p>Mentor: {i.application?.mentorDecision||"—"}{i.application?.mentorDecidedAt&&
  <> · {new Date(i.application.mentorDecidedAt).toLocaleString()}</>}<br/>
 HR: {i.application?.hrDecision||"—"}{i.application?.hrDecidedAt&&
  <> · {new Date(i.application.hrDecidedAt).toLocaleString()}</>}</p>
 {i.eligibilityNotes&&<p>Eligibility: {i.eligibilityNotes}</p>}
 {i.portfolioUrl&&<p>Portfolio: <a href={i.portfolioUrl} target="_blank" rel="noreferrer">{i.portfolioUrl}</a></p>}
 </div>}

 {tab==="Documents"&&<div className="card"><h3>Documents</h3>
 {i.resumeUrl?<p><a className="btn" href={i.resumeUrl}>Download CV (PDF)</a>
 <span className="meta"> Authorised download only (HR / assigned mentor / intern).</span></p>
 :<p className="muted">No CV uploaded.</p>}
 {i.portfolioUrl&&<p>GitHub / portfolio: <a href={i.portfolioUrl} target="_blank" rel="noreferrer">{i.portfolioUrl}</a></p>}
 </div>}

 {tab==="Agreements"&&<div className="card"><h3>Agreements</h3>
 {i.agreements.length===0?<p className="muted">Generated after HR approval.</p>:
 i.agreements.map((a:any)=><div key={a.id} className="card"><h3>{a.type.replaceAll("_"," ")}</h3>
 <p className="muted">{a.body}</p>
 <p>{a.signedAt?<>Signed by {a.signatureName} · {new Date(a.signedAt).toLocaleString()}</>:"Pending signature"}</p>
 {!a.signedAt&&own&&<button onClick={()=>{const s=prompt("Type your full name to e-sign");
  if(s)act(i.id,{action:"sign",type:a.type,signatureName:s})}}>E-sign</button>}</div>)}
 </div>}

 {tab==="Attendance"&&<div className="card"><h3>Attendance & weekly check-ins</h3>
 {own&&<p><button onClick={()=>act(i.id,{action:"attendance",type:"check-in"})}>Daily check-in</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"attendance",type:"leave"})}>Request leave</button>
 <button className="ghost" onClick={()=>{const n=prompt("Weekly check-in notes");
  const p=prompt("Project/board URL")||"";if(n)act(i.id,{action:"checkin",notes:n,projectUrl:p})}}>Weekly check-in</button></p>}
 <h3>Attendance log</h3>{(i.attendance||[]).length===0?<p className="muted">No entries yet.</p>:
 <ul>{i.attendance.map((a:any)=><li key={a.id}>{new Date(a.date).toDateString()} — {a.type} ({a.status})</li>)}</ul>}
 <h3>Weekly check-ins</h3>{(i.checkIns||[]).length===0?<p className="muted">No check-ins yet.</p>:
 i.checkIns.map((c:any)=><div key={c.id}><p><b>{new Date(c.weekOf).toDateString()}</b> — {c.notes}
 {c.projectUrl&&<> · <a href={c.projectUrl} target="_blank" rel="noreferrer">project</a></>}</p></div>)}
 </div>}

 {tab==="Performance"&&<div className="card"><h3>Evaluations</h3>
 {(role==="MENTOR"||role==="HR_ADMIN")&&<p>
 <button onClick={()=>{const s=prompt("Midpoint score 1-10");const n=prompt("Notes");
  if(s)act(i.id,{action:"evaluate",type:"MIDPOINT",score:s,notes:n})}}>Midpoint evaluation</button>
 <button onClick={()=>{const s=prompt("Final score 1-10");const n=prompt("Notes");
  if(s)act(i.id,{action:"evaluate",type:"FINAL",score:s,notes:n,
   conversionFlag:confirm("Flag for full-time conversion?")})}}>Final evaluation</button></p>}
 {i.evaluations.length===0?<p className="muted">No evaluations yet.</p>:
 i.evaluations.map((e:any)=><p key={e.id}><b>{e.type}</b> — {e.score}/10 by {e.submittedBy?.name||"staff"}
 <br/><span className="muted">{e.notes} · {new Date(e.createdAt).toLocaleString()}</span></p>)}
 {own&&<p><button className="ghost" onClick={()=>{const t=prompt("Exit survey");
  if(t)act(i.id,{action:"exitSurvey",text:t})}}>Exit survey</button></p>}
 {i.exitSurvey&&<p>Exit survey: {i.exitSurvey}</p>}
 </div>}

 {tab==="Access"&&<div className="card"><h3>Access & equipment</h3>
 {i.accessGrants.length===0?<p className="muted">Created after all agreements are signed.</p>:
 <div className="table-wrap"><table><thead><tr><th scope="col">System</th><th scope="col">State</th>
 <th scope="col">Actions</th></tr></thead><tbody>
 {i.accessGrants.map((g:any)=><tr key={g.id}><td>{g.system}</td>
 <td>{g.revokedAt?"Revoked":g.grantedAt?"Granted":"Pending"}</td>
 <td>{(role==="IT"||role==="HR_ADMIN")&&<>
 <button onClick={()=>act(i.id,{action:"grantAccess",system:g.system})}>Grant</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"revokeAccess",system:g.system})}>Revoke</button></>}</td></tr>)}
 </tbody></table></div>}</div>}

 {tab==="Activity"&&<div className="card"><h3>Activity history</h3>
 {role!=="HR_ADMIN"?<p className="muted">Full audit history is visible to HR admin. Your lifecycle and decisions are shown in Overview.</p>:
 (i.activity||[]).length===0?<p className="muted">No audit entries for this record yet.</p>:
 <ul>{i.activity.map((a:any)=><li key={a.id}><b>{a.action}</b>
 <span className="meta"> {a.actor?a.actor.name:"system"} · {new Date(a.createdAt).toLocaleString()}
 {a.detail?` · ${a.detail}`:""}</span></li>)}</ul>}</div>}
 </>);}
