"use client";import {useEffect,useState} from "react";
import InternCard from "@/components/InternCard";import {useMe} from "@/components/DashShell";
export default function My(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 return(<><h1>My internship</h1>
 <p className="muted">Your profile holds documents, agreements, attendance, check-ins and evaluations.</p>
 {interns.map(i=><InternCard key={i.id} i={i}/>)}
 {interns.length===0&&<div className="card"><p>No internship record linked to your email yet.</p>
 <p><a className="btn" href="/apply">Apply for an internship</a></p></div>}</>);}
