"use client";import {useState} from "react";
export default function StatusForm(){
 const [result,setResult]=useState<any>(null);const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:any){e.preventDefault();setBusy(true);setErr("");setResult(null);
  const f=new FormData(e.target);
  try{const r=await fetch("/api/status",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({reference:f.get("reference"),email:f.get("email")})});
   const d=await r.json().catch(()=>({}));
   if(r.ok)setResult(d);else setErr(d.error||"Lookup failed. Please try again.");
  }catch{setErr("Network error — please try again.")}setBusy(false)}
 const fmt=(s:string)=>new Date(s).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
 return(<div className="card" style={{maxWidth:560,margin:"40px auto"}}><h1>Check your application status</h1>
 <p className="muted">Enter the reference number from your confirmation (for example IRS-2026-AB3K9XYZ) and the email address you applied with.</p>
 <form onSubmit={submit}>
 <label>Reference number<input name="reference" required autoComplete="off" placeholder="IRS-2026-AB3K9XYZ"/></label>
 <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
 {err&&<p className="err" role="alert">{err}</p>}
 <button disabled={busy} style={{width:"100%"}}>{busy?"Checking…":"Check status"}</button></form>
 {result&&<section aria-live="polite" style={{marginTop:18}}>
  <h2 style={{marginTop:0}}>{result.status}</h2>
  <table><tbody>
   <tr><th scope="row">Reference</th><td>{result.reference}</td></tr>
   <tr><th scope="row">Track</th><td>{result.track}</td></tr>
   <tr><th scope="row">Cohort</th><td>{result.cohort}</td></tr>
   <tr><th scope="row">Submitted</th><td>{fmt(result.submittedAt)}</td></tr>
   <tr><th scope="row">Last updated</th><td>{fmt(result.updatedAt)}</td></tr>
  </tbody></table></section>}
 <p style={{fontSize:14}}>Lost your reference? It was shown when you applied and sent to your email. Still stuck? Contact <a href="mailto:samueljackie157@gmail.com">samueljackie157@gmail.com</a>.</p></div>)}
