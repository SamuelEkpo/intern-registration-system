"use client";import {useEffect,useState} from "react";
const TRACKS=["frontend","backend","data","devops","product","design","ai-automation","cybersecurity"];
export default function Apply(){const [cohorts,setCohorts]=useState<any[]>([]);const [msg,setMsg]=useState("");const [ok,setOk]=useState(false);const [busy,setBusy]=useState(false);
 useEffect(()=>{fetch("/api/cohorts").then(r=>r.json()).then(d=>setCohorts(Array.isArray(d)?d:[])).catch(()=>setCohorts([]))},[]);
 async function submit(e:any){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/apply",{method:"POST",body:new FormData(e.target)});const d=await r.json();setOk(r.ok);setMsg(r.ok?"Application received. We will be in touch about next steps.":(d.error||"Application failed"))}catch{setOk(false);setMsg("Network error — please try again")}setBusy(false)}
 return(<div className="card"><h1>Internship application</h1><p className="muted">Tell us who you are, where you study, and the track and cohort you want.</p><form onSubmit={submit}>
 <fieldset><legend>About you</legend><div className="grid"><label>Full name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label>
 <label>Phone<input name="phone" required/></label><label>University<input name="university" required/></label>
 <label>Course of study<input name="course" required/></label><label>Graduation year<input name="graduationYear" type="number" required/></label>
 </div></fieldset><fieldset><legend>Programme</legend><div className="grid"><label>GitHub / portfolio URL<input name="portfolioUrl" type="url"/></label>
 <label>Track<select name="track">{TRACKS.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Cohort<select name="cohortId">{cohorts.map(c=><option key={c.id} value={c.id}>{c.name}{c.isDemo?" (demo)":""}</option>)}</select></label>
 <label>Duration (months)<select name="durationMonths"><option>3</option><option>6</option></select></label>
 <label>CV / resume (PDF, max 5MB)<input name="cv" type="file" accept=".pdf,.doc,.docx"/></label></div></fieldset>
 {cohorts.length===0&&<p className="muted">Loading cohorts… if none appear, applications are not open yet.</p>}{msg&&<p className={ok?"ok":"err"}>{msg}</p>}<button disabled={busy||cohorts.length===0}>{busy?"Submitting…":"Submit application"}</button></form></div>)}
