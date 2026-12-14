"use client";import {useEffect,useState} from "react";
async function act(id:string,body:any){const r=await fetch(`/api/interns/${id}/action`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
 const d=await r.json();if(!r.ok)alert(d.error);location.reload()}
export default function Dashboard(){const [interns,setInterns]=useState<any[]>([]);const [users,setUsers]=useState<any[]>([]);
 const [status,setStatus]=useState("");const [track,setTrack]=useState("");const [uni,setUni]=useState("");
 const load=()=>fetch(`/api/interns?status=${status}&track=${track}&university=${uni}`).then(async r=>{if(r.status===401)location.href="/login";else setInterns(await r.json())});
 useEffect(()=>{load();fetch("/api/users").then(r=>r.ok?r.json():[]).then(setUsers)},[]);
 const mentors=users.filter(u=>u.role==="MENTOR");
 const byStatus=(st:string)=>interns.filter(i=>i.status===st).length;
 const stages=["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED"];
 const maxStage=Math.max(1,...stages.map(byStatus));
 const activePct=interns.length?Math.round(100*(byStatus("ACTIVE")+byStatus("COMPLETED"))/interns.length):0;
 const evals=interns.flatMap(i=>i.evaluations||[]);const avgEval=evals.length?(evals.reduce((a,e)=>a+Number(e.score||0),0)/evals.length).toFixed(1):"—";
 const stagePct=(st:string)=>Math.round(100*Math.max(0,stages.indexOf(st)+1)/stages.length);
 return(<div className="dash"><aside className="side"><h3>InternReg</h3>
 <a href="/dashboard">Overview</a><a href="/apply">Applications</a><a href="/login">Sign in</a><a href="/">Home</a>
 <p className="muted">Cohort placement overview from live records.</p></aside>
 <section><h1>Placement overview</h1>
 <div className="kpis">
 <div className="kpi"><b>{interns.length}</b><span>Records shown</span></div>
 <div className="kpi"><b>{byStatus("ACTIVE")}</b><span>Active interns</span></div>
 <div className="kpi"><b>{byStatus("APPLIED")}</b><span>Awaiting review</span></div>
 <div className="kpi"><b>{avgEval}</b><span>Avg evaluation score</span></div></div>
 <div className="grid"><div className="card"><h3>Pipeline by stage</h3>
 {interns.length===0?<p className="muted">No records yet — charts appear once applications exist.</p>:
 <div className="bars">{stages.map(st=><div className="bar" key={st}><span>{st}</span><i style={{width:(100*byStatus(st)/maxStage)+"%"}}></i><b>{byStatus(st)}</b></div>)}</div>}
 </div><div className="card"><h3>Active + completed share</h3>
 <div className="donut" style={{background:`conic-gradient(#38e1c6 ${activePct}%,#123c5c 0)`}}><b>{activePct}%</b></div>
 <p className="muted" style={{textAlign:"center"}}>of records shown</p></div></div>
 <div className="card"><div className="grid">
 <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All</option>{["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED","TERMINATED","REJECTED"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Track<input value={track} onChange={e=>setTrack(e.target.value)} placeholder="backend"/></label>
 <label>University<input value={uni} onChange={e=>setUni(e.target.value)}/></label></div>
 <button onClick={load}>Filter</button>
 <button className="ghost" onClick={async()=>{const r=await fetch("/api/reminders",{method:"POST"});alert(JSON.stringify(await r.json()))}}>Send reminders (HR)</button></div>
 {interns.map(i=><div className="card" key={i.id}><div className="row"><div className="ring" style={{"--p":stagePct(i.status)} as any}><b>{stagePct(i.status)}%</b></div><div className="grow"><h3>{i.name} <span className="chip">{i.status}</span><span className="chip">{i.track}</span><span className="chip">{i.cohort?.name}{i.cohort?.isDemo?" demo":""}</span>
 {i.conversionFlag&&<span className="chip">conversion pipeline</span>}</h3>
 <p className="muted">{i.email} · {i.university} · {i.course} · grad {i.graduationYear} · mentor: {i.mentorAssignment?.mentor?.name||"unassigned"}
 {i.endDate&&<> · ends {new Date(i.endDate).toDateString()}</>}</p>
 <p>Application: mentor {i.application?.mentorDecision} / HR {i.application?.hrDecision} ·
 Agreements: {i.agreements.map((a:any)=>`${a.type.replaceAll("_"," ")} ${a.signedAt?"signed":"pending"}`).join(", ")||"not generated"} ·
 Access: {i.accessGrants.map((g:any)=>`${g.system}${g.revokedAt?" revoked":g.grantedAt?" granted":" pending"}`).join(", ")||"none"}</p>
 <div>
 <button onClick={()=>act(i.id,{action:"mentorReview",decision:"APPROVED"})}>Mentor approve</button>
 <button onClick={()=>act(i.id,{action:"hrDecide",decision:"APPROVED"})}>HR approve</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"hrDecide",decision:"REJECTED"})}>HR reject</button>
 <button onClick={()=>act(i.id,{action:"activate"})}>Activate</button>
 <button onClick={()=>{const s=prompt("Score 1-10");const n=prompt("Notes");if(s)act(i.id,{action:"evaluate",type:"MIDPOINT",score:s,notes:n})}}>Midpoint eval</button>
 <button onClick={()=>{const s=prompt("Score 1-10");const n=prompt("Notes");if(s)act(i.id,{action:"evaluate",type:"FINAL",score:s,notes:n,conversionFlag:confirm("Flag for full-time conversion?")})}}>Final eval</button>
 <button onClick={()=>act(i.id,{action:"complete"})}>Complete + offboard</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"terminate"})}>Terminate</button></div>
 <div>{mentors.map(m=><button className="ghost" key={m.id} onClick={()=>act(i.id,{action:"assignMentor",mentorId:m.id,team:prompt("Team")||"Engineering"})}>Assign mentor: {m.name}</button>)}</div>
 <div>{i.accessGrants.map((g:any)=><span key={g.id}><button className="ghost" onClick={()=>act(i.id,{action:"grantAccess",system:g.system})}>Grant {g.system}</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"revokeAccess",system:g.system})}>Revoke {g.system}</button></span>)}</div>
 <InternSelf intern={i}/></div></div></div>)}
 {interns.length===0&&<p className="muted">No records match.</p>}</section></div>)}
function InternSelf({intern}:{intern:any}){return(<div>
 {intern.agreements.filter((a:any)=>!a.signedAt).map((a:any)=><button key={a.id} onClick={()=>{const s=prompt("Type your full name to e-sign "+a.type);if(s)act(intern.id,{action:"sign",type:a.type,signatureName:s})}}>Sign {a.type.replaceAll("_"," ")}</button>)}
 <button className="ghost" onClick={()=>act(intern.id,{action:"attendance",type:"check-in"})}>Daily check-in</button>
 <button className="ghost" onClick={()=>act(intern.id,{action:"attendance",type:"leave"})}>Request leave</button>
 <button className="ghost" onClick={()=>{const n=prompt("Weekly check-in notes");const p=prompt("Project/board URL (GitHub Projects/Jira)")||"";if(n)act(intern.id,{action:"checkin",notes:n,projectUrl:p})}}>Weekly check-in</button>
 <button className="ghost" onClick={()=>{const t=prompt("Exit survey");if(t)act(intern.id,{action:"exitSurvey",text:t})}}>Exit survey</button></div>)}
