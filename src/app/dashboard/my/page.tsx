"use client";import {useEffect,useState} from "react";
import InternCard from "@/components/InternCard";import {useMe} from "@/components/DashShell";
export default function My(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 return(<><h1>My internship</h1>
 {me&&me.role!=="INTERN"&&<p className="muted">You are signed in as {me.role.replaceAll("_"," ")} — this view shows records visible to your role. Interns see only their own record here.</p>}
 {interns.map(i=><InternCard key={i.id} i={i} role={me?.role||""} mentors={[]}/>)}
 {interns.length===0&&<div className="card"><p>No internship record linked to your email yet.</p>
 <p><a className="btn" href="/apply">Apply for an internship</a></p></div>}</>);}
