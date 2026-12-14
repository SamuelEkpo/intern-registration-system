"use client";import {useEffect,useState} from "react";
import {Kpi,STAGES} from "@/components/ui";import {useMe} from "@/components/DashShell";
export default function Overview(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 const by=(st:string)=>interns.filter(i=>i.status===st).length;
 const max=Math.max(1,...STAGES.map(by));
 const pct=interns.length?Math.round(100*(by("ACTIVE")+by("COMPLETED"))/interns.length):0;
 const evals=interns.flatMap(i=>i.evaluations||[]);
 const avg=evals.length?(evals.reduce((a,e)=>a+Number(e.score||0),0)/evals.length).toFixed(1):"—";
 const title=me?.role==="INTERN"?"My internship overview":me?.role==="MENTOR"?"Mentor overview":"Placement overview";
 return(<><h1>{title}</h1>
 <p className="muted">{me?.role==="INTERN"?"Your record, agreements, check-ins and evaluations.":me?.role==="MENTOR"?"Interns assigned to you, from live records.":"Cohort placement overview from live records."}</p>
 <div className="kpis"><Kpi value={interns.length} label="Records shown"/>
 <Kpi value={by("ACTIVE")} label="Active interns"/><Kpi value={by("APPLIED")} label="Awaiting review"/>
 <Kpi value={avg} label="Avg evaluation score"/></div>
 <div className="grid"><div className="card"><h3>Pipeline by stage</h3>
 {interns.length===0?<p className="muted">No records yet — charts appear once applications exist.</p>:
 <div className="bars">{STAGES.map(st=><div className="bar" key={st}><span>{st}</span>
 <i style={{width:(100*by(st)/max)+"%"}}></i><b>{by(st)}</b></div>)}</div>}</div>
 <div className="card"><h3>Active + completed share</h3>
 <div className="donut" role="img" aria-label={`${pct} percent active or completed`}
 style={{background:`conic-gradient(#38e1c6 ${pct}%,#123c5c 0)`}}><b>{pct}%</b></div>
 <p className="muted" style={{textAlign:"center"}}>of records shown</p></div></div>
 <p><a className="btn" href="/dashboard/interns">View interns</a>
 {me?.role==="HR_ADMIN"&&<button className="ghost" onClick={async()=>{const r=await fetch("/api/reminders",{method:"POST"});alert(JSON.stringify(await r.json()))}}>Send reminders (HR)</button>}</p></>);}
