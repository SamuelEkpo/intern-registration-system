"use client";import {useEffect,useState} from "react";
import {StatusChip,act} from "@/components/ui";import {useMe} from "@/components/DashShell";
const fmt=(d:any)=>d?new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"No due date";
export default function MentorPortal(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);const [loaded,setLoaded]=useState(false);
 const [sel,setSel]=useState("");const [task,setTask]=useState({title:"",description:"",dueDate:""});
 const [review,setReview]=useState<Record<string,any>>({});const [att,setAtt]=useState({type:"present",date:""});
 const [evalForm,setEvalForm]=useState({type:"MIDPOINT",score:8,notes:""});
 const [ret,setRet]=useState({recommendation:"RETAIN",note:""});
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok){const d=await r.json();setInterns(d);if(d[0])setSel(d[0].id)}}).finally(()=>setLoaded(true))},[]);
 const tasks=interns.flatMap(i=>(i.weeklyTasks||[]).map((t:any)=>({...t,internName:i.name})));
 const subs=interns.flatMap(i=>(i.taskSubmissions||[]).map((t:any)=>({...t,internName:i.name,internId:i.id})));
 const pending=subs.filter((s:any)=>s.status==="SUBMITTED");
 const evals=interns.flatMap(i=>i.evaluations||[]);
 const done=tasks.filter((t:any)=>t.status==="COMPLETED").length;
 const pct=tasks.length?Math.round(100*done/tasks.length):0;
 if(me&&!["MENTOR","HR_ADMIN"].includes(me.role))return(<div className="mentor"><h1>Mentor portal</h1>
  <div className="mentor-panel"><p>This portal is for mentors and HR. Your assigned mentor reviews your work here.</p></div></div>);
 return(<div className="mentor">
  <div className="mentor-head"><div><p className="mentor-brand">✦ teammate · mentorship</p><h1>Mentor portal</h1>
   <p className="muted">Assigned interns, weekly tasks, submission reviews, scoring, attendance, retention and final evaluations — live records only.</p></div>
   <span className="mentor-create">＋ Assign a task below</span></div>
  <div className="mentor-stats">
   <div className="mstat purple"><small>Assigned interns</small><b>{loaded?interns.length:"…"}</b><span>{interns.filter(i=>i.status==="ACTIVE").length} active</span></div>
   <div className="mstat"><small>Weekly tasks assigned</small><b>{tasks.length}</b><span>{done} completed</span></div>
   <div className="mstat"><small>Submissions to review</small><b>{pending.length}</b><span>{subs.length} total submissions</span></div>
   <div className="mstat"><small>Evaluations recorded</small><b>{evals.length}</b><span>{evals.filter((e:any)=>e.type==="FINAL").length} final</span></div>
  </div>
  <div className="mentor-row">
   <section className="mentor-panel"><h3>Tasks progress</h3>
    <div className="mentor-ring" role="img" aria-label={`${pct} percent of weekly tasks completed`}
     style={{background:`conic-gradient(#7c3aed ${pct}%,#171717 ${pct}% ${Math.min(100,pct+25)}%,#e5e0f5 0)`}}>
     <div><b>{pct}%</b><small>Tasks completed</small></div></div>
    <p className="meta">● Completed &nbsp; ● In progress &nbsp; ◌ Assigned</p>
    {tasks.length===0&&<p className="muted">No weekly tasks assigned yet.</p>}</section>
   <section className="mentor-panel"><h3>Assigned interns</h3>
    {interns.length===0?<p className="muted">{loaded?"No interns assigned to you yet. HR assigns interns before mentor review.":"Loading assigned interns…"}</p>:
    <ul className="plain-list">{interns.map(i=><li key={i.id}><a href={`/dashboard/interns/${i.id}`}><b>{i.name}</b></a>
     <span className="meta"> {i.track} · {i.mentorAssignment?.team||"team not set"} · {fmt(i.startDate)} → {fmt(i.endDate)}</span>
     <StatusChip status={i.status}/></li>)}</ul>}</section>
  </div>

  <section className="mentor-panel"><h3>Assign weekly task / project</h3>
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

  <section className="mentor-panel"><h3>Review submissions & give feedback</h3>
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

  <div className="mentor-row">
   <section className="mentor-panel"><h3>Record attendance</h3>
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
   <section className="mentor-panel"><h3>Performance score & end-of-internship evaluation</h3>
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
    {evals.length>0&&<ul className="plain-list">{interns.flatMap(i=>(i.evaluations||[]).map((e:any)=>({...e,internName:i.name}))).slice(0,5)
     .map((e:any)=><li key={e.id}><b>{e.type} {e.score}/10</b> — {e.internName}: {e.notes}</li>)}</ul>}
   </section>
  </div>

  <section className="mentor-panel"><h3>Recommend retention</h3>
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
 </div>);}
