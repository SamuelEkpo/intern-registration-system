"use client";import {useEffect,useMemo,useState} from "react";
import {StatusChip,act} from "@/components/ui";import {useMe} from "@/components/DashShell";
import {attendanceSummary,avgPerformancePct,pipelineCounts,upcomingTasks,monthlyCumulative} from "@/lib/mentor";
const fmt=(d:any)=>d?new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"No due date";
const initials=(n:string)=>(n||"?").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
const ago=(d:any)=>{const s=(Date.now()-+new Date(d))/1000;if(s<3600)return `${Math.max(1,Math.round(s/60))}m ago`;
 if(s<86400)return `${Math.round(s/3600)}h ago`;return `${Math.round(s/86400)}d ago`};
function Robot(){return(<svg className="mp-robot" viewBox="0 0 220 170" role="img" aria-label="Mentor assistant illustration">
 <ellipse cx="110" cy="152" rx="72" ry="10" fill="#ddd2ff"/>
 <rect x="58" y="108" width="104" height="42" rx="8" fill="#4c1d95"/><rect x="66" y="114" width="88" height="28" rx="5" fill="#c4b5fd"/>
 <rect x="48" y="34" width="124" height="86" rx="38" fill="#fff" stroke="#ddd2ff" strokeWidth="4"/>
 <rect x="66" y="50" width="88" height="54" rx="26" fill="#17113a"/>
 <circle cx="92" cy="76" r="8" fill="#7dd3fc"/><circle cx="128" cy="76" r="8" fill="#7dd3fc"/>
 <path d="M94 92q16 10 32 0" stroke="#7dd3fc" strokeWidth="4" fill="none" strokeLinecap="round"/>
 <rect x="38" y="66" width="14" height="34" rx="7" fill="#8b5cf6"/><rect x="168" y="66" width="14" height="34" rx="7" fill="#8b5cf6"/>
 <path d="M110 34V16" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round"/><circle cx="110" cy="12" r="7" fill="#8b5cf6"/>
 <path d="M172 128l26-34" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round"/><path d="M188 94h12v12" stroke="#8b5cf6" strokeWidth="5" fill="none" strokeLinecap="round"/>
</svg>);}
export default function MentorPortal(){const me=useMe();const [all,setAll]=useState<any[]>([]);const [loaded,setLoaded]=useState(false);
 const [cohort,setCohort]=useState("ALL");const [sel,setSel]=useState("");
 const [task,setTask]=useState({title:"",description:"",dueDate:""});
 const [review,setReview]=useState<Record<string,any>>({});const [att,setAtt]=useState({type:"present",date:""});
 const [evalForm,setEvalForm]=useState({type:"MIDPOINT",score:8,notes:""});
 const [ret,setRet]=useState({recommendation:"RETAIN",note:""});
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok){const d=await r.json();setAll(d);if(d[0])setSel(d[0].id)}}).finally(()=>setLoaded(true))},[]);
 const cohorts=useMemo(()=>[...new Map(all.filter(i=>i.cohort).map(i=>[i.cohort.id,i.cohort])).values()],[all]);
 const interns=cohort==="ALL"?all:all.filter(i=>i.cohortId===cohort);
 useEffect(()=>{if(interns.length&&!interns.some(i=>i.id===sel))setSel(interns[0].id)},[cohort]); // eslint-disable-line
 const tasks=interns.flatMap(i=>(i.weeklyTasks||[]).map((t:any)=>({...t,internName:i.name,internId:i.id,kind:"Weekly task"})));
 const projects=interns.flatMap(i=>(i.projectAssignments||[]).map((t:any)=>({...t,internName:i.name,internId:i.id,kind:"Project"})));
 const subs=interns.flatMap(i=>(i.taskSubmissions||[]).map((t:any)=>({...t,internName:i.name,internId:i.id})));
 const pending=subs.filter((s:any)=>s.status==="SUBMITTED");
 const evals=interns.flatMap(i=>(i.evaluations||[]).map((e:any)=>({...e,internName:i.name})));
 const pipe=pipelineCounts(interns);
 const avg=avgPerformancePct([...evals,...subs]);
 const attAll=attendanceSummary(interns.flatMap(i=>i.attendance||[]));
 const upcoming=upcomingTasks([...tasks,...projects],5);
 const months=monthlyCumulative(interns,4);
 const maxM=Math.max(1,...months.map(m=>m.value));
 const points=months.map((m,i)=>`${20+i*86},${118-(m.value/maxM)*92}`).join(" ");
 const activity=[
  ...subs.map((s:any)=>({at:s.reviewedAt||s.createdAt,icon:s.reviewedAt?"✓":"▤",
    text:s.reviewedAt?`Reviewed ${s.internName}'s submission — ${s.status.replaceAll("_"," ").toLowerCase()}`:`${s.internName} submitted “${s.title}”`})),
  ...tasks.map((t:any)=>({at:t.createdAt,icon:"▦",text:`Task assigned to ${t.internName}: ${t.title}`})),
  ...evals.map((e:any)=>({at:e.createdAt,icon:"★",text:`${e.type.toLowerCase()} evaluation for ${e.internName} — ${e.score}/10`})),
  ...interns.flatMap(i=>(i.attendance||[]).map((a:any)=>({at:a.date,icon:"◉",text:`Attendance for ${i.name}: ${a.type}`}))),
 ].filter(a=>a.at).sort((a,b)=>+new Date(b.at)-+new Date(a.at)).slice(0,6);
 const hour=new Date().getHours();
 const greet=hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";
 const first=(me?.name||"Mentor").split(" ")[0];
 const donut=pipe.total?`conic-gradient(#7c3aed 0 ${100*pipe.active/pipe.total}%,#38bdf8 ${100*pipe.active/pipe.total}% ${100*(pipe.active+pipe.completed)/pipe.total}%,#cbd5e1 ${100*(pipe.active+pipe.completed)/pipe.total}% ${100*(pipe.active+pipe.completed+pipe.onHold+pipe.applied)/pipe.total}%,#fca5a5 0)`:"#e9e4fb";
 const nav:[string,string,string][]=[["#overview","Overview","⌂"],["#my-interns","My Interns","◎"],["#reviews","Reviews","★"],
  ["#assigned-tasks","Assigned Tasks","▤"],["#performance","Performance","▥"],["#messages","Messages","✉"],
  ["/dashboard","Dashboard","▦"],["/dashboard/reviews","Application review","▧"]];
 async function signOut(){await fetch("/api/auth/logout",{method:"POST"});location.href="/login";}
 if(me&&!["MENTOR","HR_ADMIN"].includes(me.role))return(<div className="mentor"><h1>Mentor portal</h1>
  <div className="mentor-panel"><p>This portal is for mentors and HR. Your assigned mentor reviews your work here.</p>
  <p><a href="/dashboard">Back to your dashboard</a></p></div></div>);
 const kpis=[
  {icon:"◎",label:"My Interns",value:loaded?interns.length:"…",sub:`${pipe.applied} awaiting review`,cls:"violet"},
  {icon:"▤",label:"Pending Reviews",value:pending.length,sub:"View all →",href:"#reviews",cls:"blue"},
  {icon:"✓",label:"Active Interns",value:pipe.active,sub:"View details →",href:"#my-interns",cls:"green"},
  {icon:"♛",label:"Completed",value:pipe.completed,sub:"View report →",href:"#performance",cls:"amber"},
  {icon:"★",label:"Avg Performance",value:avg===null?"—":avg+"%",sub:avg===null?"No scores yet":`${evals.length+subs.filter((s:any)=>s.score).length} scores recorded`,cls:"purple"}];
 return(<div className="mp">
  <aside className="mp-side" aria-label="Mentor workspace">
   <a className="mp-logo" href="#overview"><span aria-hidden="true">◆</span><span>Intern<strong>Reg</strong><small>Mentorship Portal</small></span></a>
   <div className="mp-profile"><span className="mp-avatar">{initials(me?.name||"M")}<i aria-hidden="true"/></span>
    <span><b>{me?.name||"Loading…"}</b><small>{me?.role==="HR_ADMIN"?"HR ADMIN":"MENTOR"}</small></span></div>
   <p className="mp-navlabel">MENTOR WORKSPACE</p>
   <nav>{nav.map(([href,label,icon],i)=><a key={label} href={href} className={i===0?"active":""}>
     <span aria-hidden="true">{icon}</span>{label}{label==="Reviews"&&pending.length>0&&<em>{pending.length}</em>}
     {label==="Messages"&&pending.length>0&&<em>{pending.length}</em>}</a>)}</nav>
   <div className="mp-sidecard"><span aria-hidden="true">➤</span><b>Mentor. Guide. Grow.</b>
    <p>Build the next generation of great talent.</p></div>
   <button className="mp-signout" onClick={signOut}>↪ Sign Out</button>
  </aside>

  <main className="mp-main" id="overview">
   <header className="mp-head">
    <div><h1><span aria-hidden="true">👋</span> {greet}, {first}!</h1>
     <p>Here&apos;s what&apos;s happening with your assigned interns.</p></div>
    <div className="mp-headtools">
     <label className="mp-cohort"><span aria-hidden="true">▦</span>
      <select aria-label="Cohort" value={cohort} onChange={e=>setCohort(e.target.value)}>
       <option value="ALL">All cohorts</option>
       {cohorts.map((c:any)=><option key={c.id} value={c.id}>Cohort: {c.name}{c.isDemo?" (demo)":""}</option>)}
      </select></label>
     <a className="mp-bell" href="#reviews" aria-label={`${pending.length} pending reviews`}>♩{pending.length>0&&<em>{pending.length}</em>}</a>
    </div>
    <div className="mp-hero-art"><p className="mp-bubble">Great mentorship builds great careers.</p><Robot/></div>
   </header>

   <section className="mp-kpis" aria-label="Mentor key figures">
    {kpis.map(k=><article key={k.label} className={`mp-kpi ${k.cls}`}>
     <span className="mp-kpi-icon" aria-hidden="true">{k.icon}</span><b>{k.value}</b><p>{k.label}</p>
     {k.href?<a href={k.href}>{k.sub}</a>:<small>{k.sub}</small>}</article>)}
   </section>

   <div className="mp-row wide">
    <section className="mp-card" aria-label="Internship pipeline">
     <div className="mp-cardhead"><div><h2>▥ Internship Pipeline</h2><p>Track the progress of your assigned interns</p></div>
      <span className="mp-pill">{cohort==="ALL"?"All cohorts":cohorts.find((c:any)=>c.id===cohort)?.name}</span></div>
     {interns.length===0?<p className="muted">{loaded?"No interns assigned yet — HR assigns interns before mentor review.":"Loading assigned interns…"}</p>:
     <div className="mp-pipeline">
      <div className="mp-donut" role="img" aria-label={`${pipe.total} total interns`} style={{background:donut}}>
       <div><b>{pipe.total}</b><small>Total Interns</small></div></div>
      <ul className="mp-legend">
       <li><i className="dot violet"/><span>Active</span><b>{pipe.active}</b><small>{pipe.total?Math.round(100*pipe.active/pipe.total):0}%</small></li>
       <li><i className="dot sky"/><span>Completed</span><b>{pipe.completed}</b><small>{pipe.total?Math.round(100*pipe.completed/pipe.total):0}%</small></li>
       <li><i className="dot grey"/><span>On hold / applied</span><b>{pipe.onHold+pipe.applied}</b><small>{pipe.total?Math.round(100*(pipe.onHold+pipe.applied)/pipe.total):0}%</small></li>
       <li><i className="dot red"/><span>Exited</span><b>{pipe.exited}</b><small>{pipe.total?Math.round(100*pipe.exited/pipe.total):0}%</small></li>
      </ul>
      <figure className="mp-line"><svg viewBox="0 0 300 140" role="img" aria-label="Cumulative assigned interns by month">
       {[30,60,90,118].map(y=><line key={y} x1="14" x2="292" y1={y} y2={y} stroke="#eee7ff"/>)}
       <polyline points={points} fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round"/>
       {months.map((m,i)=><g key={m.label}><circle cx={20+i*86} cy={118-(m.value/maxM)*92} r="5" fill="#7c3aed"/>
        <text x={20+i*86} y={136} textAnchor="middle" fontSize="11" fill="#777">{m.label}</text>
        <text x={20+i*86} y={104-(m.value/maxM)*92} textAnchor="middle" fontSize="11" fontWeight="700" fill="#4c1d95">{m.value}</text></g>)}
      </svg><figcaption>Cumulative assigned interns</figcaption></figure>
     </div>}
    </section>
    <section className="mp-card" aria-label="Recent activity">
     <div className="mp-cardhead"><h2>⚡ Recent Activity</h2><a href="#messages">View all →</a></div>
     {activity.length===0?<p className="muted">No mentor activity yet. Reviews, tasks and evaluations appear here as they happen.</p>:
     <ol className="mp-timeline">{activity.map((a,i)=><li key={i}><span aria-hidden="true">{a.icon}</span>
       <div><p>{a.text}</p><small>{ago(a.at)}</small></div></li>)}</ol>}
    </section>
   </div>

   <div className="mp-row">
    <section className="mp-card" aria-label="Upcoming tasks">
     <div className="mp-cardhead"><h2>▦ Upcoming Tasks</h2><a href="#assigned-tasks">View all →</a></div>
     {upcoming.length===0&&pending.length===0?<p className="muted">Nothing due. Assign a weekly task below and it will appear here.</p>:
     <ul className="mp-upcoming">
      {pending.slice(0,2).map((s:any)=><li key={s.id}><span className="mp-date"><small>REVIEW</small><b>{new Date(s.createdAt).getDate()}</b></span>
       <div><b>Review submission — {s.internName}</b><small>{s.title}</small></div>
       <a className="mp-due" href="#reviews">Pending</a></li>)}
      {upcoming.map((t:any)=><li key={t.id}><span className="mp-date"><small>{new Date(t.dueDate).toLocaleDateString("en-GB",{month:"short"}).toUpperCase()}</small>
       <b>{new Date(t.dueDate).getDate()}</b></span>
       <div><b>{t.title} — {t.internName}</b><small>{t.kind} · {t.status}</small></div>
       <span className="mp-due">{fmt(t.dueDate)}</span></li>)}
     </ul>}
    </section>
    <section className="mp-card" id="my-interns" aria-label="My assigned interns">
     <div className="mp-cardhead"><h2>◎ My Assigned Interns</h2><a href="/dashboard/interns">View all →</a></div>
     {interns.length===0?<p className="muted">{loaded?"No interns assigned to you yet.":"Loading…"}</p>:
     <div className="mp-interns">{interns.slice(0,6).map(i=><article key={i.id}>
       <span className="mp-avatar big">{initials(i.name)}<i aria-hidden="true"/></span>
       <b>{i.name}</b><small>{i.track} · {i.mentorAssignment?.team||"team not set"}</small>
       <small>{fmt(i.startDate)} → {fmt(i.endDate)}</small>
       <div><StatusChip status={i.status}/><a className="mp-quick" href={`/dashboard/interns/${i.id}`} aria-label={`Open ${i.name} profile`}>→</a></div>
      </article>)}</div>}
    </section>
   </div>

   <section className="mp-card" id="assigned-tasks"><h2>Assign weekly task / project</h2>
    {interns.length===0?<p className="muted">Assign an intern first — tasks need a real intern record.</p>:
    <form onSubmit={e=>{e.preventDefault();act(sel,{action:"assignWeeklyTask",...task})}}>
     <label>Intern<select value={sel} onChange={e=>setSel(e.target.value)}>
      {interns.map(i=><option key={i.id} value={i.id}>{i.name} — {i.track}</option>)}</select></label>
     <label>Task title<input required value={task.title} onChange={e=>setTask({...task,title:e.target.value})}/></label>
     <label>Description<textarea required value={task.description} onChange={e=>setTask({...task,description:e.target.value})}/></label>
     <label>Due date<input type="date" value={task.dueDate} onChange={e=>setTask({...task,dueDate:e.target.value})}/></label>
     <button className="purple-btn">＋ Assign weekly task</button>
     <button type="button" className="ghost" onClick={()=>act(sel,{action:"assignProject",title:task.title,description:task.description,dueDate:task.dueDate})}>Assign as project instead</button>
    </form>}
    {tasks.length>0&&<ul className="plain-list">{tasks.slice(0,8).map((t:any)=><li key={t.id}><b>{t.title}</b> — {t.internName}
     <span className="meta"> due {fmt(t.dueDate)} · {t.status}</span></li>)}</ul>}
   </section>

   <section className="mp-card" id="reviews"><h2>Reviews — submissions & feedback</h2>
    {subs.length===0?<p className="muted">No task submissions yet. Interns submit weekly tasks from their dashboard.</p>:
    subs.slice(0,10).map((s:any)=>{const r=review[s.id]||{status:"APPROVED",feedback:"",score:8};return(
     <article key={s.id} className="review-card"><b>{s.title}</b> — {s.internName}
      <span className="meta"> {fmt(s.createdAt)} · {s.status}{s.score?` · ${s.score}/10`:""}</span>
      <p>{s.notes}{s.url&&<> · <a href={s.url} target="_blank" rel="noreferrer">submission link</a></>}</p>
      {s.feedback&&<p className="next-action">Feedback: {s.feedback}</p>}
      <form onSubmit={e=>{e.preventDefault();act(s.internId,{action:"reviewSubmission",submissionId:s.id,...r})}}>
       <label>Decision<select value={r.status} onChange={e=>setReview({...review,[s.id]:{...r,status:e.target.value}})}>
        <option value="APPROVED">Approve</option><option value="CHANGES_REQUESTED">Request changes</option></select></label>
       <label>Score (1–10)<input type="number" min="1" max="10" value={r.score}
        onChange={e=>setReview({...review,[s.id]:{...r,score:Number(e.target.value)}})}/></label>
       <label>Feedback<textarea required value={r.feedback}
        onChange={e=>setReview({...review,[s.id]:{...r,feedback:e.target.value}})}/></label>
       <button className="purple-btn">Save review & score</button></form></article>)})}
   </section>

   <div className="mp-row" id="performance">
    <section className="mp-card"><h2>Record attendance</h2>
     <p className="meta">Totals: {attAll.present} present · {attAll.absent} absent · {attAll.late} late · {attAll.leave} leave</p>
     {interns.length===0?<p className="muted">No assigned interns yet.</p>:
     <form onSubmit={e=>{e.preventDefault();act(sel,{action:"recordAttendance",...att})}}>
      <label>Intern<select value={sel} onChange={e=>setSel(e.target.value)}>
       {interns.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
      <label>Status<select value={att.type} onChange={e=>setAtt({...att,type:e.target.value})}>
       <option value="present">Present</option><option value="absent">Absent</option>
       <option value="late">Late</option><option value="leave">Leave</option></select></label>
      <label>Date<input type="date" value={att.date} onChange={e=>setAtt({...att,date:e.target.value})}/></label>
      <button className="purple-btn">Record attendance</button></form>}
     <ul className="plain-list">{interns.flatMap(i=>(i.attendance||[]).map((a:any)=>({...a,internName:i.name}))).slice(0,5)
      .map((a:any)=><li key={a.id}>{a.internName} — {a.type} · {fmt(a.date)}</li>)}</ul>
    </section>
    <section className="mp-card"><h2>Performance score & end-of-internship evaluation</h2>
     {interns.length===0?<p className="muted">No assigned interns yet.</p>:
     <form onSubmit={e=>{e.preventDefault();act(sel,{action:"evaluate",...evalForm})}}>
      <label>Intern<select value={sel} onChange={e=>setSel(e.target.value)}>
       {interns.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
      <label>Type<select value={evalForm.type} onChange={e=>setEvalForm({...evalForm,type:e.target.value})}>
       <option value="MIDPOINT">Midpoint performance</option><option value="FINAL">Final / end-of-internship</option></select></label>
      <label>Score (1–10)<input type="number" min="1" max="10" value={evalForm.score}
       onChange={e=>setEvalForm({...evalForm,score:Number(e.target.value)})}/></label>
      <label>Feedback<textarea required value={evalForm.notes} onChange={e=>setEvalForm({...evalForm,notes:e.target.value})}/></label>
      <button className="purple-btn">Save evaluation</button></form>}
     {evals.length>0&&<ul className="plain-list">{evals.slice(0,5)
      .map((e:any)=><li key={e.id}><b>{e.type} {e.score}/10</b> — {e.internName}: {e.notes}</li>)}</ul>}
    </section>
   </div>

   <section className="mp-card"><h2>Recommend retention</h2>
    {interns.length===0?<p className="muted">No assigned interns yet.</p>:
    <form onSubmit={e=>{e.preventDefault();act(sel,{action:"recommendRetention",...ret})}}>
     <label>Intern<select value={sel} onChange={e=>setSel(e.target.value)}>
      {interns.map(i=><option key={i.id} value={i.id}>{i.name}{i.retentionRecommendation?` — ${i.retentionRecommendation}`:""}</option>)}</select></label>
     <label>Recommendation<select value={ret.recommendation} onChange={e=>setRet({...ret,recommendation:e.target.value})}>
      <option value="RETAIN">Recommend retention / conversion</option>
      <option value="CONSIDER">Consider</option><option value="NOT_RECOMMENDED">Not recommended</option></select></label>
     <label>Reason<textarea required value={ret.note} onChange={e=>setRet({...ret,note:e.target.value})}/></label>
     <button className="purple-btn">Save retention recommendation</button></form>}
   </section>

   <section className="mp-card" id="messages"><h2>Messages & feedback</h2>
    {subs.filter((s:any)=>s.feedback).length===0?
     <p className="muted">No feedback messages yet. Feedback you save on a review appears here and on the intern&apos;s dashboard.
      Direct chat is not part of this portal yet — use email for anything urgent.</p>:
     <ul className="plain-list">{subs.filter((s:any)=>s.feedback).slice(0,8).map((s:any)=>
      <li key={s.id}><b>To {s.internName}</b> <span className="meta">{fmt(s.reviewedAt||s.createdAt)} · {s.title}</span><br/>{s.feedback}</li>)}</ul>}
   </section>
  </main>
 </div>);}
