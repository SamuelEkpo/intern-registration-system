"use client";import {useEffect,useState} from "react";
export default function Page(){const [d,setD]=useState<any>(null),[draft,setDraft]=useState("");
 useEffect(()=>{fetch("/api/analytics").then(r=>r.json()).then(setD)},[]);
 if(!d)return <main className="card"><h1>Analytics</h1><p>Loading… (HR only)</p></main>;
 if(d.error)return <main className="card"><h1>Analytics</h1><p>HR admin only.</p></main>;
 const s=d.summary;const Bars=({title,rows}:any)=><section className="card"><h2>{title}</h2>{rows.map((r:any)=><p key={r.name}><b>{r.name}</b>: {r.count}</p>)}</section>;
 return <main><h1>Analytics & reporting</h1><p>Total {s.total} · Completion {s.completionRate}% · Avg evaluation {s.avgScore??"—"} · Retained {s.retained} · Unassigned {s.unassigned}</p>
 <p><a className="btn" href="/api/analytics?format=csv">Export CSV (audited)</a></p>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
 <Bars title="By status" rows={s.byStatus}/><Bars title="By track" rows={s.byTrack}/><Bars title="By cohort" rows={s.byCohort}/></div>
 <section className="card"><h2>AI assistance (drafts, human review)</h2>
 <p>Deterministic draft helper — no external AI, no scores, no decisions. Edit before use.</p>
 <select id="ai-intern">{d.interns.map((i:any)=><option key={i.id} value={i.id}>{i.name} — {i.track}</option>)}</select>
 <button onClick={async()=>{const id=(document.getElementById("ai-intern") as HTMLSelectElement).value;
  const r=await fetch(`/api/analytics?draft=${id}&kind=summary`);setDraft((await r.json()).draft||"")}}>Draft application summary</button>
 <button onClick={async()=>{const id=(document.getElementById("ai-intern") as HTMLSelectElement).value;
  const r=await fetch(`/api/analytics?draft=${id}&kind=feedback`);setDraft((await r.json()).draft||"")}}>Draft feedback</button>
 {draft&&<textarea readOnly value={draft} rows={5} style={{width:"100%"}}/>}</section></main>}
