"use client";import {useEffect,useMemo,useState} from "react";
import {StatusChip} from "@/components/ui";import {useMe} from "@/components/DashShell";
const PAGE=10;
export default function Interns(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 const [q,setQ]=useState(()=>typeof location!=="undefined"?new URLSearchParams(location.search).get("q")||"":"");const [status,setStatus]=useState("");const [track,setTrack]=useState("");
 const [sort,setSort]=useState("newest");const [page,setPage]=useState(1);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 const rows=useMemo(()=>{let r=interns.filter(i=>
  (!status||i.status===status)&&(!track||i.track===track)&&
  (!q||[i.name,i.email,i.university,i.course,i.mentorAssignment?.mentor?.name||""]
   .join(" ").toLowerCase().includes(q.toLowerCase())));
  r=[...r].sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):
   sort==="status"?a.status.localeCompare(b.status):
   +new Date(b.createdAt)- +new Date(a.createdAt));return r},[interns,q,status,track,sort]);
 const pages=Math.max(1,Math.ceil(rows.length/PAGE));
 const view=rows.slice((page-1)*PAGE,page*PAGE);
 return(<><h1>{me?.role==="MENTOR"?"My assigned interns":"Applicants & intern directory"}</h1>
 <p className="muted">Search, filter and sort live records. Open a profile for documents, agreements and actions.</p>
 <div className="card"><div className="toolbar">
 <label>Search<input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}}
  placeholder="Name, email, university, mentor…"/></label>
 <label>Status<select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>
 <option value="">All statuses</option>
 {["APPLIED","APPROVED","ONBOARDED","ACTIVE","COMPLETED","TERMINATED","REJECTED"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Track<select value={track} onChange={e=>{setTrack(e.target.value);setPage(1)}}>
 <option value="">All tracks</option>
 {["frontend","backend","data","devops","product","design","ai-automation","cybersecurity"].map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Sort<select value={sort} onChange={e=>setSort(e.target.value)}>
 <option value="newest">Newest first</option><option value="name">Name A–Z</option>
 <option value="status">Status</option></select></label></div>
 <div className="table-wrap"><table><thead><tr><th scope="col">Intern</th><th scope="col">Track / cohort</th>
 <th scope="col">Status</th><th scope="col">Mentor</th><th scope="col">Decisions</th><th scope="col"></th></tr></thead>
 <tbody>{view.map(i=><tr key={i.id}>
 <td><a href={`/dashboard/interns/${i.id}`}><b>{i.name}</b></a><br/><span className="meta">{i.email} · {i.university}</span></td>
 <td>{i.track}<br/><span className="meta">{i.cohort?.name}{i.cohort?.isDemo?" (demo)":""}</span></td>
 <td><StatusChip status={i.status}/></td>
 <td>{i.mentorAssignment?.mentor?.name||<span className="muted">unassigned</span>}</td>
 <td className="meta">Mentor {i.application?.mentorDecision||"—"} · HR {i.application?.hrDecision||"—"}</td>
 <td><a className="btn ghost" href={`/dashboard/interns/${i.id}`}>Profile</a></td></tr>)}</tbody></table></div>
 {rows.length===0&&<p className="muted">No records match.</p>}
 <div className="pager"><button className="ghost" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button>
 <span className="meta">Page {page} of {pages} · {rows.length} records</span>
 <button className="ghost" disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div></div></>);}
