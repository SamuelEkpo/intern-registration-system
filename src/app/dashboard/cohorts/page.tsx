"use client";import {useEffect,useState} from "react";import {useMe} from "@/components/DashShell";
export default function Cohorts(){const me=useMe();const [cohorts,setCohorts]=useState<any[]>([]);const [msg,setMsg]=useState("");
 const load=()=>fetch("/api/cohorts").then(r=>r.json()).then(d=>setCohorts(Array.isArray(d)?d:[]));
 useEffect(()=>{load()},[]);
 async function create(e:any){e.preventDefault();const f=new FormData(e.target);
  const r=await fetch("/api/cohorts",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({name:f.get("name"),intakeStart:f.get("intakeStart"),intakeEnd:f.get("intakeEnd"),
    tracks:String(f.get("tracks")||"").split(",").map(s=>s.trim()).filter(Boolean)})});
  setMsg(r.ok?"Cohort created.":"Could not create cohort (HR admin only).");if(r.ok){e.target.reset();load()}}
 return(<><h1>Cohorts</h1><div className="grid">
 {cohorts.map(c=><div className="card" key={c.id}><h3>{c.name}{c.isDemo&&<span className="chip">demo</span>}</h3>
 <p className="muted">{new Date(c.intakeStart).toDateString()} → {new Date(c.intakeEnd).toDateString()}</p>
 <p>{(c.tracks||[]).map((t:string)=><span className="pill" key={t}>{t}</span>)}</p></div>)}
 {cohorts.length===0&&<p className="muted">No cohorts yet.</p>}</div>
 {me?.role==="HR_ADMIN"&&<div className="card"><h3>Create cohort</h3><form onSubmit={create}>
 <div className="grid"><label>Name<input name="name" required/></label>
 <label>Intake start<input name="intakeStart" type="date" required/></label>
 <label>Intake end<input name="intakeEnd" type="date" required/></label>
 <label>Tracks (comma separated)<input name="tracks" placeholder="frontend, backend, data"/></label></div>
 {msg&&<p className="ok">{msg}</p>}<button>Create cohort</button></form></div>}</>);}
