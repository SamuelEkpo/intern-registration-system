"use client";import {useState} from "react";
export default function Login(){const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:any){e.preventDefault();setBusy(true);setErr("");const f=new FormData(e.target);
  const r=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:f.get("email"),password:f.get("password")})});
  if(r.ok)location.href="/dashboard";else{setErr((await r.json()).error||"Sign in failed");setBusy(false)}}
 return(<div className="card" style={{maxWidth:440,margin:"40px auto"}}><h1>Sign in</h1>
 <form onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="email" required/></label>
 <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
 {err&&<p className="err">{err}</p>}<button disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form></div>)}
