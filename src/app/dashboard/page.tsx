"use client";import {useEffect,useState} from "react";
import {Kpi,STAGES,StatusChip} from "@/components/ui";import {useMe} from "@/components/DashShell";
export default function Overview(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 const [cohorts,setCohorts]=useState<any[]>([]);const [activity,setActivity]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())});
  fetch("/api/cohorts").then(r=>r.json()).then(d=>setCohorts(Array.isArray(d)?d:[])).catch(()=>{});
  fetch("/api/audit").then(async r=>{if(r.ok)setActivity((await r.json()).slice(0,8))}).catch(()=>{})},[]);
 const by=(st:string)=>interns.filter(i=>i.status===st).length;
 const max=Math.max(1,...STAGES.map(by));
 const pct=interns.length?Math.round(100*(by("ACTIVE")+by("COMPLETED"))/interns.length):0;
 const evals=interns.flatMap(i=>i.evaluations||[]);
 const avg=evals.length?(evals.reduce((a,e)=>a+Number(e.score||0),0)/evals.length).toFixed(1):"—";
 const title=me?.role==="INTERN"?"My internship":me?.role==="MENTOR"?"Mentor workspace":
  me?.role==="IT"?"IT provisioning overview":"Executive dashboard";
 return(<><h1>{title}</h1>
 <p className="muted">{me?.role==="HR_ADMIN"?"Programme health from live records — applicants, pipeline, cohorts and recent activity.":
  me?.role==="MENTOR"?"Your assigned interns and pending reviews.":
  me?.role==="IT"?"Access grants waiting to be provisioned or revoked.":
  "Your record, agreements, check-ins and evaluations."}</p>
 <div className="kpis"><Kpi value={interns.length} label="Total applicants"/>
 <Kpi value={by("APPLIED")} label="Pending applications"/><Kpi value={by("APPROVED")+by("ONBOARDED")} label="Approved / onboarding"/>
 <Kpi value={by("ACTIVE")} label="Active interns"/><Kpi value={by("COMPLETED")} label="Completed"/>
 <Kpi value={avg} label="Avg evaluation score"/></div>
 <div className="grid"><div className="card"><h3>Pipeline by stage</h3>
 {interns.length===0?<p className="muted">No records yet — charts appear once applications exist.</p>:
 <div className="bars">{STAGES.map(st=><div className="bar" key={st}><span>{st}</span>
 <i style={{width:(100*by(st)/max)+"%"}}></i><b>{by(st)}</b></div>)}</div>}</div>
 <div className="card"><h3>Active + completed share</h3>
 <div className="donut" role="img" aria-label={`${pct} percent active or completed`}
 style={{background:`conic-gradient(#0D9488 ${pct}%,#e2e8f0 0)`}}><b>{pct}%</b></div>
 <p className="muted" style={{textAlign:"center"}}>of records shown</p></div></div>
 {me?.role==="HR_ADMIN"&&<div className="grid">
 <div className="card"><h3>Cohort performance</h3>
 {cohorts.length===0?<p className="muted">No cohorts yet.</p>:
 <div className="table-wrap"><table><thead><tr><th scope="col">Cohort</th><th scope="col">Applicants</th>
 <th scope="col">Active</th><th scope="col">Completed</th></tr></thead><tbody>
 {cohorts.map(c=>{const rows=interns.filter(i=>i.cohortId===c.id);return(<tr key={c.id}>
 <td>{c.name}{c.isDemo?" (demo)":""}</td><td>{rows.length}</td>
 <td>{rows.filter(i=>i.status==="ACTIVE").length}</td>
 <td>{rows.filter(i=>i.status==="COMPLETED").length}</td></tr>)})}</tbody></table></div>}</div>
 <div className="card"><h3>Recent activity</h3>
 {activity.length===0?<p className="muted">No audit activity yet.</p>:
 <ul>{activity.map(a=><li key={a.id}><b>{a.action}</b> <span className="meta">
 {a.actor?a.actor.name:"system"} · {new Date(a.createdAt).toLocaleString()}</span></li>)}</ul>}
 <p><a href="/dashboard/audit">Full audit log</a></p></div></div>}
 <p><a className="btn" href="/dashboard/interns">People directory</a>
 {me?.role==="HR_ADMIN"&&<button className="ghost" onClick={async()=>{
  const r=await fetch("/api/reminders",{method:"POST"});alert(JSON.stringify(await r.json()))}}>Send reminders</button>}</p>
 {interns.slice(0,5).length>0&&<div className="card"><h3>Latest records</h3>
 <div className="table-wrap"><table><thead><tr><th scope="col">Name</th><th scope="col">Track</th>
 <th scope="col">Status</th><th scope="col">Mentor</th></tr></thead><tbody>
 {interns.slice(0,5).map(i=><tr key={i.id}><td><a href={`/dashboard/interns/${i.id}`}>{i.name}</a></td>
 <td>{i.track}</td><td><StatusChip status={i.status}/></td>
 <td>{i.mentorAssignment?.mentor?.name||"unassigned"}</td></tr>)}</tbody></table></div></div>}</>);}
