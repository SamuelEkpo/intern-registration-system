"use client";import {useEffect,useState} from "react";
import InternCard from "@/components/InternCard";import {useMe} from "@/components/DashShell";
export default function Interns(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 const [users,setUsers]=useState<any[]>([]);const [status,setStatus]=useState("");
 const [track,setTrack]=useState("");const [uni,setUni]=useState("");
 const load=()=>fetch(`/api/interns?status=${encodeURIComponent(status)}&track=${encodeURIComponent(track)}&university=${encodeURIComponent(uni)}`)
  .then(async r=>{if(r.ok)setInterns(await r.json())});
 useEffect(()=>{load();fetch("/api/users").then(r=>r.ok?r.json():[]).then(setUsers)},[]);
 return(<><h1>Interns</h1>
 <div className="card"><div className="grid">
 <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All</option>
 {["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED","TERMINATED","REJECTED"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Track<input value={track} onChange={e=>setTrack(e.target.value)} placeholder="backend"/></label>
 <label>University<input value={uni} onChange={e=>setUni(e.target.value)}/></label></div>
 <button onClick={load}>Filter</button></div>
 {interns.map(i=><InternCard key={i.id} i={i} role={me?.role||""} mentors={users.filter(u=>u.role==="MENTOR")}/>)}
 {interns.length===0&&<p className="muted">No records match.</p>}</>);}
