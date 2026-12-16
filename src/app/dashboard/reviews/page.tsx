"use client";import {useEffect,useState} from "react";
import InternCard from "@/components/InternCard";import {useMe} from "@/components/DashShell";
export default function Reviews(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 const queue=interns.filter(i=>i.status==="APPLIED");
 return(<><h1>Application review</h1>
 <p className="muted">{me?.role==="MENTOR"?"Applications assigned to you awaiting your review.":
 "Applications awaiting mentor review or HR confirmation. Order: HR assigns a mentor on the profile, the mentor reviews, then HR approves (HR override with a recorded reason is available on the profile if the mentor cannot review yet)."}</p>
 {queue.map(i=><InternCard key={i.id} i={i}/>)}
 {queue.length===0&&<div className="card"><p>No applications awaiting review.</p></div>}</>);}
