"use client";import {useEffect,useState} from "react";
import {STAGES,StatusChip,stagePct,nextAction,act} from "@/components/ui";import {useMe} from "@/components/DashShell";import {attendanceSummary} from "@/lib/mentor";
const fmt=(d:any)=>d?new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"Not set yet";
export default function Overview(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 const [cohorts,setCohorts]=useState<any[]>([]);const [activity,setActivity]=useState<any[]>([]);
 const [resources,setResources]=useState<any[]>([]);const [loaded,setLoaded]=useState(false);
 const [task,setTask]=useState({title:"",notes:"",url:""});
 const [res,setRes]=useState({title:"",description:"",url:"",track:""});
 useEffect(()=>{Promise.all([
  fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())}),
  fetch("/api/cohorts").then(r=>r.json()).then(d=>setCohorts(Array.isArray(d)?d:[])).catch(()=>{}),
  fetch("/api/audit").then(async r=>{if(r.ok)setActivity((await r.json()).slice(0,8))}).catch(()=>{}),
  fetch("/api/resources").then(async r=>{if(r.ok)setResources(await r.json())}).catch(()=>{}),
 ]).finally(()=>setLoaded(true))},[]);
 const by=(st:string)=>interns.filter(i=>i.status===st).length;
 const max=Math.max(1,...STAGES.map(by));
 const pct=interns.length?Math.round(100*(by("ACTIVE")+by("COMPLETED"))/interns.length):0;
 const evals=interns.flatMap(i=>i.evaluations||[]);
 const avg=evals.length?(evals.reduce((a,e)=>a+Number(e.score||0),0)/evals.length).toFixed(1):"—";
 const mine=me?.role==="INTERN"?interns[0]:null;
 const focus=mine||interns[0]||null;
 const submissions=interns.flatMap(i=>(i.taskSubmissions||[]).map((t:any)=>({...t,internName:i.name})));
 const projects=interns.flatMap(i=>(i.projectAssignments||[]).map((t:any)=>({...t,internName:i.name,internId:i.id})));
 const attendance=interns.flatMap(i=>i.attendance||[]);
 const checkIns=interns.flatMap(i=>i.checkIns||[]);
 const first=(me?.name||"there").split(" ")[0];
 const now=new Date();const year=now.getFullYear(),month=now.getMonth();
 const firstDay=new Date(year,month,1);const startOffset=(firstDay.getDay()+6)%7;
 const daysInMonth=new Date(year,month+1,0).getDate();
 const calCells=[...Array(startOffset).fill(null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 const heroCards=[
  {icon:"◎",title:"Total applicants",value:interns.length,sub:`${by("APPLIED")} pending review`,p:interns.length?100:0},
  {icon:"⬢",title:"Active interns",value:by("ACTIVE"),sub:`${by("APPROVED")+by("ONBOARDED")} approved / onboarding`,p:pct},
  {icon:"★",title:"Avg evaluation",value:avg,sub:evals.length?`${evals.length} evaluation${evals.length===1?"":"s"} recorded`:"No evaluations yet",p:evals.length?Math.min(100,Number(avg)*10):0}];

 if(me?.role==="HR_ADMIN"){
  const pending=interns.filter(i=>i.status==="APPLIED");
  const unassigned=interns.filter(i=>!i.mentorAssignment&&!["REJECTED","TERMINATED","COMPLETED"].includes(i.status));
  const reviewSubs=submissions.filter((t:any)=>t.status==="SUBMITTED"||t.status==="PENDING");
  const kpis=[["Total applicants",interns.length,`${pending.length} awaiting decision`,"◎","peach"],
   ["Active interns",by("ACTIVE"),`${by("ONBOARDED")} onboarding`,"⬢","green"],
   ["Pending reviews",pending.length+reviewSubs.length,"applications + submissions","▤","yellow"],
   ["Completed",by("COMPLETED"),"certificates on completion","★","blue"],
   ["Avg performance",avg,evals.length?`${evals.length} evaluations`:"no evaluations yet","◉","lilac"]];
  const tasks=[...pending.slice(0,4).map(i=>({t:`Review application — ${i.name}`,s:`${i.track} · applied ${fmt(i.createdAt)}`,tag:"Applicant",href:`/dashboard/interns/${i.id}`})),
   ...unassigned.slice(0,3).map(i=>({t:`Assign mentor — ${i.name}`,s:"No mentor assigned yet",tag:"Mentor",href:`/dashboard/interns/${i.id}`})),
   ...projects.filter((x:any)=>x.status!=="COMPLETED").slice(0,3).map((x:any)=>({t:x.title,s:`${x.internName} · due ${fmt(x.dueDate)}`,tag:"Project",href:`/dashboard/interns/${x.internId}`}))];
  return(<div className="hrdash">
   <div className="hr-head"><div><p className="hr-eyebrow">Admin · HR workspace</p>
    <h1>Hello, {first} 👋</h1><p className="muted">What needs your decision today? Live programme records only.</p></div>
    <div className="hr-actions"><a className="hr-chip dark" href="/dashboard/reviews">Application review</a>
     <a className="hr-chip" href="/dashboard/interns">Applicants & interns</a>
     <a className="hr-chip" href="/dashboard/cohorts">Cohorts</a>
     <button className="hr-chip gold" onClick={async()=>{const r=await fetch("/api/reminders",{method:"POST"});alert(JSON.stringify(await r.json()))}}>Send reminders</button></div></div>

   <div className="hr-kpis">{kpis.map(([t,v,sub,icon,tone]:any)=><article key={t} className={`hr-kpi ${tone}`}>
     <span aria-hidden="true">{icon}</span><small>{t}</small><b>{loaded?v:"…"}</b><p>{sub}</p></article>)}</div>

   <div className="hr-grid">
    <section className="hr-card hr-dark" aria-label="Internship pipeline">
     <div className="panel-head"><div><h3>Internship pipeline</h3><p>Applicants by lifecycle stage</p></div>
      <span className="hr-live">● Live</span></div>
     {interns.length===0?<p>{loaded?"No records yet.":"Loading…"}</p>:
      <div className="hr-bars">{STAGES.map(st=><div key={st} className="hr-bar">
       <span>{st}</span><i><b style={{width:Math.max(3,100*by(st)/max)+"%"}}/></i><strong>{by(st)}</strong></div>)}</div>}
     <div className="hr-pipe-foot"><span><b>{pct}%</b> active / completed</span>
      <span><b>{unassigned.length}</b> without mentor</span><span><b>{cohorts.length}</b> cohorts</span></div>
    </section>

    <section className="hr-card" aria-label="Calendar">
     <div className="panel-head"><h3>{now.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</h3>
      <a className="panel-pill" href="/dashboard/cohorts">Cohorts</a></div>
     <div className="cal-grid">{["M","T","W","T","F","S","S"].map((d,i)=><b key={i}>{d}</b>)}
      {calCells.map((d,i)=><span key={i} className={d===now.getDate()?"today":""}>{d||""}</span>)}</div>
     <p className="meta">{pending.length?`${pending.length} application${pending.length===1?"":"s"} waiting for HR decision.`:"No applications waiting."}</p>
    </section>

    <section className="hr-card hr-wide" aria-label="Applicant management">
     <div className="panel-head"><div><h3>Applicant management</h3><p className="meta">Latest records — open a profile to assign mentor, approve or reject.</p></div>
      <a className="panel-pill" href="/dashboard/interns">All people</a></div>
     {interns.length===0?<p className="muted">No applicants yet.</p>:
      <div className="table-wrap"><table><thead><tr><th>Name</th><th>Track</th><th>Cohort</th><th>Status</th><th>Mentor</th><th>Applied</th></tr></thead>
       <tbody>{interns.slice(0,8).map(i=><tr key={i.id}><td><a href={`/dashboard/interns/${i.id}`}><b>{i.name}</b></a>
        <span className="meta block">{i.email}</span></td><td>{i.track}</td><td>{i.cohort?.name||"—"}</td>
        <td><StatusChip status={i.status}/></td><td>{i.mentorAssignment?.mentor?.name||<span className="err">unassigned</span>}</td>
        <td>{fmt(i.createdAt)}</td></tr>)}</tbody></table></div>}
    </section>

    <section className="hr-card hr-tasks" aria-label="Tasks board">
     <div className="panel-head"><h3>Tasks board</h3><span className="hr-tag">{tasks.length} open</span></div>
     {tasks.length===0?<p className="muted">Nothing waiting — board clear.</p>:
      <ul className="hr-tasklist">{tasks.map((t,i)=><li key={i}><a href={t.href}><b>{t.t}</b>
       <span>{t.s}</span></a><em>{t.tag}</em></li>)}</ul>}
    </section>

    <section className="hr-card" aria-label="Cohort performance">
     <h3>Cohort performance</h3>
     {cohorts.length===0?<p className="muted">No cohorts yet.</p>:
      <div className="table-wrap"><table><thead><tr><th>Cohort</th><th>Applicants</th><th>Active</th><th>Done</th></tr></thead>
       <tbody>{cohorts.map(c=>{const rows=interns.filter(i=>i.cohortId===c.id);return<tr key={c.id}>
        <td>{c.name}{c.isDemo?" (demo)":""}</td><td>{rows.length}</td>
        <td>{rows.filter(i=>i.status==="ACTIVE").length}</td><td>{rows.filter(i=>i.status==="COMPLETED").length}</td></tr>})}</tbody></table></div>}
    </section>

    <section className="hr-card hr-activity" aria-label="Recent activity">
     <div className="panel-head"><h3>Recent activity</h3><a className="panel-pill" href="/dashboard/audit">Audit log</a></div>
     {activity.length===0?<p className="muted">No audit activity yet.</p>:
      <ul className="hr-timeline">{activity.map(a=><li key={a.id}><i aria-hidden="true">✓</i>
       <div><b>{a.action}</b><span>{a.actor?a.actor.name:"system"} · {new Date(a.createdAt).toLocaleString()}</span></div></li>)}</ul>}
    </section>
   </div>
  </div>);}
 return(<div className="pastel">
  <h1>Dashboard</h1>
  <section className="welcome" aria-label="Welcome">
   <div className="welcome-copy"><h2>Welcome back, {first}</h2>
    <p>{me?.role==="HR_ADMIN"?"Programme health from live records — applicants, pipeline, cohorts and activity.":
     me?.role==="MENTOR"?"Your assigned interns, reviews, projects and feedback.":
     me?.role==="IT"?"Access grants waiting to be provisioned or revoked.":
     "Your profile, department, mentor, tasks, projects and progress."}</p>
    <a className="join-btn" href={me?.role==="INTERN"?"/dashboard/my":"/dashboard/interns"}>
     {me?.role==="INTERN"?"My internship":"People directory"} <span aria-hidden="true">›</span></a>
    {me?.role==="HR_ADMIN"&&<button className="join-btn ghost-dark" onClick={async()=>{
     const r=await fetch("/api/reminders",{method:"POST"});alert(JSON.stringify(await r.json()))}}>Send reminders</button>}
   </div>
   <div className="welcome-cards">{heroCards.map(c=><article key={c.title} className="hero-card">
     <span className="hero-icon" aria-hidden="true">{c.icon}</span>
     <h3>{c.title}</h3><p className="hero-value">{loaded?c.value:"…"}</p>
     <div className="mini-bar" role="img" aria-label={`${c.p} percent`}><i style={{width:c.p+"%"}}/></div>
     <p className="meta">{c.sub}</p></article>)}</div>
  </section>

  <div className="pastel-row">
   <section className="panel peach" aria-label="Pipeline by stage">
    <div className="panel-head"><h3>Pipeline by stage</h3><span className="panel-pill">Live records</span></div>
    {interns.length===0?<p className="muted">{loaded?"No records yet — the chart appears once applications exist.":"Loading records…"}</p>:
    <div className="column-chart">{STAGES.map(st=><div className="column" key={st}>
      <span className="column-track"><i style={{height:Math.max(6,100*by(st)/max)+"%"}}><b>{by(st)}</b></i></span>
      <small>{st}</small></div>)}</div>}
   </section>
   <section className="panel yellow" aria-label="Progress tracker">
    <div className="panel-head"><h3>Progress tracker</h3><b>{pct}<small>/100</small></b></div>
    <div className="rank-bar" role="img" aria-label={`${pct} percent active or completed`}><i style={{width:pct+"%"}}><span>›</span></i></div>
    <div className="rank-cards">
     <div><span aria-hidden="true">★</span><b>{by("COMPLETED")}</b><small>Completed</small></div>
     <div><span aria-hidden="true">⬢</span><b>{submissions.length+checkIns.length}</b><small>Task submissions & check-ins</small></div>
    </div>
    <p className="meta">Active + completed share of records shown. No points are invented — counts come from live records.</p>
   </section>
  </div>

  <div className="pastel-row">
   <section className="panel blue" aria-label="Upcoming and latest records">
    <div className="panel-head"><h3>{projects.length?"Project assignments":"Latest records"}</h3>
     <a className="panel-pill" href="/dashboard/interns">All people</a></div>
    {projects.length>0?<div className="table-wrap"><table><thead><tr><th scope="col">Project</th><th scope="col">Intern</th>
      <th scope="col">Due date</th><th scope="col">Status</th></tr></thead><tbody>
      {projects.slice(0,6).map((p:any)=><tr key={p.id}><td><a href={`/dashboard/interns/${p.internId}`}>{p.title}</a></td>
       <td>{p.internName}</td><td>{fmt(p.dueDate)}</td><td><span className="chip">{p.status}</span></td></tr>)}
     </tbody></table></div>
    :interns.length===0?<p className="muted">No records yet.</p>
    :<div className="table-wrap"><table><thead><tr><th scope="col">Name</th><th scope="col">Track</th>
      <th scope="col">Applied</th><th scope="col">Status</th><th scope="col">Mentor</th></tr></thead><tbody>
      {interns.slice(0,6).map(i=><tr key={i.id}><td><a href={`/dashboard/interns/${i.id}`}>{i.name}</a></td>
       <td>{i.track}</td><td>{fmt(i.createdAt)}</td><td><StatusChip status={i.status}/></td>
       <td>{i.mentorAssignment?.mentor?.name||"unassigned"}</td></tr>)}
     </tbody></table></div>}
   </section>
   <section className="panel green calendar" aria-label="Calendar">
    <h3>{now.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</h3>
    <div className="cal-grid" aria-hidden="true">{["M","T","W","T","F","S","S"].map((d,i)=><b key={i}>{d}</b>)}
     {calCells.map((d,i)=><span key={i} className={d===now.getDate()?"today":""}>{d||""}</span>)}</div>
    <p className="meta">{focus?.endDate?`Next programme end date shown: ${fmt(focus.endDate)}`:"Programme dates appear once an intern is approved."}</p>
   </section>
  </div>

  <section className="panel white" aria-label="Personal profile and placement">
   <div className="panel-head"><h3>{mine?"My personal profile & placement":"Personal profile & placement"}</h3>
    {focus&&<a className="panel-pill" href={`/dashboard/interns/${focus.id}`}>Open profile</a>}</div>
   {!focus?<p className="muted">{loaded?"No internship record linked yet. Apply or ask HR to link your record.":"Loading profile…"}</p>:
   <div className="feature-grid">
    <div><small>Name</small><b>{focus.name}</b><span>{focus.email}</span></div>
    <div><small>Department / team</small><b>{focus.mentorAssignment?.team||"Not assigned yet"}</b><span>{focus.track} track · {focus.cohort?.name}{focus.cohort?.isDemo?" (demo)":""}</span></div>
    <div><small>Assigned mentor</small><b>{focus.mentorAssignment?.mentor?.name||"Not assigned yet"}</b><span>{focus.mentorAssignment?.mentor?.email||"HR assigns a mentor before review"}</span></div>
    <div><small>Start date</small><b>{fmt(focus.startDate)}</b><span>{focus.durationMonths} month programme</span></div>
    <div><small>End date</small><b>{fmt(focus.endDate)}</b><span><StatusChip status={focus.status}/></span></div>
    <div><small>University</small><b>{focus.university}</b><span>{focus.course} · grad {focus.graduationYear}</span></div>
   </div>}
   {focus&&<><div className="progress-line" role="img" aria-label={`Lifecycle progress ${stagePct(focus.status)} percent`}>
     <i style={{width:stagePct(focus.status)+"%"}}/></div><p className="next-action">{nextAction(focus)}</p></>}
  </section>

  <div className="feature-panels">
   <section className="panel peach-soft"><h3>Weekly task submissions</h3>
    {submissions.length===0&&checkIns.length===0?<p className="muted">No weekly submissions yet.</p>:
     <ul className="plain-list">{submissions.slice(0,5).map((t:any)=><li key={t.id}><b>{t.title}</b> — {t.internName}
      <span className="meta"> {fmt(t.createdAt)} · {t.status}</span>{t.url&&<> · <a href={t.url} target="_blank" rel="noreferrer">submission</a></>}</li>)}
      {checkIns.slice(0,3).map((c:any)=><li key={c.id}><b>Weekly check-in</b> — {c.notes}
       <span className="meta"> {fmt(c.weekOf)}</span></li>)}</ul>}
    {mine&&<form onSubmit={e=>{e.preventDefault();act(mine.id,{action:"submitTask",...task})}}>
     <label>Task title<input required value={task.title} onChange={e=>setTask({...task,title:e.target.value})}/></label>
     <label>What you did<textarea required value={task.notes} onChange={e=>setTask({...task,notes:e.target.value})}/></label>
     <label>Submission link (optional)<input type="url" value={task.url} onChange={e=>setTask({...task,url:e.target.value})} placeholder="https://…"/></label>
     <button>Submit weekly task</button></form>}
   </section>

   <section className="panel yellow-soft"><h3>Learning resources</h3>
    {resources.length===0?<p className="muted">No learning resources published yet. HR or a mentor can add the first one.</p>:
     <ul className="plain-list">{resources.slice(0,6).map((r:any)=><li key={r.id}>
      <a href={r.url} target="_blank" rel="noreferrer"><b>{r.title}</b></a>
      <span className="meta"> {r.track?`· ${r.track}`:""}</span><br/><span>{r.description}</span></li>)}</ul>}
    {(me?.role==="HR_ADMIN"||me?.role==="MENTOR")&&<form onSubmit={async e=>{e.preventDefault();
      const r=await fetch("/api/resources",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(res)});
      if(!r.ok)alert((await r.json()).error||"Could not add resource");else location.reload();}}>
     <label>Resource title<input required value={res.title} onChange={e=>setRes({...res,title:e.target.value})}/></label>
     <label>Description<input required value={res.description} onChange={e=>setRes({...res,description:e.target.value})}/></label>
     <label>Link<input required type="url" value={res.url} onChange={e=>setRes({...res,url:e.target.value})} placeholder="https://…"/></label>
     <label>Track (optional)<input value={res.track} onChange={e=>setRes({...res,track:e.target.value})}/></label>
     <button>Add learning resource</button></form>}
   </section>

   <section className="panel blue-soft"><h3>Project assignments</h3>
    {projects.length===0?<p className="muted">No project assignments yet. HR or the assigned mentor assigns projects from an intern profile.</p>:
     <ul className="plain-list">{projects.slice(0,6).map((p:any)=><li key={p.id}><b>{p.title}</b> — {p.internName}
      <span className="meta"> due {fmt(p.dueDate)} · {p.status}</span><br/><span>{p.description}</span></li>)}</ul>}
   </section>

   <section className="panel green-soft"><h3>Attendance & check-in</h3>
    {(()=>{const a=attendanceSummary(attendance);return <p><b>{a.present}</b> present / check-ins · <b>{a.absent}</b> absent · <b>{a.late}</b> late · <b>{a.leave}</b> leave recorded.</p>})()}
    {attendance.length===0?<p className="muted">No attendance entries yet.</p>:
     <ul className="plain-list">{attendance.slice(0,5).map((a:any)=><li key={a.id}>{fmt(a.date)} — {a.type} ({a.status})</li>)}</ul>}
    {mine&&<p><button onClick={()=>act(mine.id,{action:"attendance",type:"check-in"})}>Daily check-in</button>
     <button className="ghost" onClick={()=>act(mine.id,{action:"attendance",type:"leave"})}>Request leave</button></p>}
   </section>

   <section className="panel peach-soft"><h3>Performance feedback</h3>
    {evals.length===0?<p className="muted">No performance feedback yet. Midpoint and final evaluations appear here.</p>:
     <ul className="plain-list">{interns.flatMap(i=>(i.evaluations||[]).map((e:any)=>({...e,internName:i.name}))).slice(0,6)
      .map((e:any)=><li key={e.id}><b>{e.type} · {e.score}/10</b> — {e.internName}<br/><span>{e.notes}</span>
       <span className="meta"> {fmt(e.createdAt)}</span></li>)}</ul>}
   </section>

   <section className="panel yellow-soft certificate"><h3>Certificate on completion</h3>
    {focus?.certificate?<><p className="cert-name">{focus.name}</p>
      <p>Completed the {focus.track} internship{focus.cohort?.name?` · ${focus.cohort.name}`:""}.</p>
      <p className="meta">Certificate {focus.certificate.code} · issued {fmt(focus.certificate.issuedAt)}</p>
      <button className="ghost" onClick={()=>window.print()}>Print certificate</button></>
     :focus?.status==="COMPLETED"?<><p>Internship completed — certificate can be issued by HR.</p>
      {me?.role==="HR_ADMIN"&&<button onClick={()=>act(focus.id,{action:"issueCertificate"})}>Issue certificate</button>}</>
     :<p className="muted">Your certificate appears here automatically once HR marks the internship completed.</p>}
   </section>
  </div>

  {me?.role==="HR_ADMIN"&&<div className="pastel-row">
   <section className="panel white"><h3>Cohort performance</h3>
    {cohorts.length===0?<p className="muted">No cohorts yet.</p>:
    <div className="table-wrap"><table><thead><tr><th scope="col">Cohort</th><th scope="col">Applicants</th>
     <th scope="col">Active</th><th scope="col">Completed</th></tr></thead><tbody>
     {cohorts.map(c=>{const rows=interns.filter(i=>i.cohortId===c.id);return(<tr key={c.id}>
      <td>{c.name}{c.isDemo?" (demo)":""}</td><td>{rows.length}</td>
      <td>{rows.filter(i=>i.status==="ACTIVE").length}</td>
      <td>{rows.filter(i=>i.status==="COMPLETED").length}</td></tr>)})}</tbody></table></div>}</section>
   <section className="panel white"><h3>Recent activity</h3>
    {activity.length===0?<p className="muted">No audit activity yet.</p>:
    <ul className="plain-list">{activity.map(a=><li key={a.id}><b>{a.action}</b> <span className="meta">
     {a.actor?a.actor.name:"system"} · {new Date(a.createdAt).toLocaleString()}</span></li>)}</ul>}
    <p><a href="/dashboard/audit">Full audit log</a></p></section>
  </div>}
 </div>);}
