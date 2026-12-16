"use client";import {useState} from "react";
export default function LoginForm({googleReady,githubReady,error}:{googleReady:boolean;githubReady:boolean;error?:string}){
 const [err,setErr]=useState(error||"");const [busy,setBusy]=useState(false);
 async function submit(e:any){e.preventDefault();setBusy(true);setErr("");const f=new FormData(e.target);
  const r=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:f.get("email"),password:f.get("password"),mfaCode:f.get("mfaCode")})});
  if(r.ok)location.href="/dashboard";else{setErr((await r.json()).error||"Sign in failed");setBusy(false)}}
 const oauthBtn=(ready:boolean,href:string,label:string,mark:string)=>ready
  ?<a className="btn ghost" href={href} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,width:"100%",boxSizing:"border-box",margin:"6px 0"}}><span aria-hidden="true" style={{fontWeight:900}}>{mark}</span>{label}</a>
  :<button className="ghost" disabled title="Not configured yet" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,width:"100%",margin:"6px 0",opacity:.55,cursor:"not-allowed"}}><span aria-hidden="true" style={{fontWeight:900}}>{mark}</span>{label} — not configured yet</button>;
 return(<div className="card" style={{maxWidth:440,margin:"40px auto"}}><h1>Sign in</h1>
 {oauthBtn(googleReady,"/api/auth/google","Continue with Google","G")}
 {oauthBtn(githubReady,"/api/auth/github","Continue with GitHub","⌥")}
 <p style={{textAlign:"center",opacity:.75,margin:"14px 0"}}>— or with email —</p>
 <form onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="email" required/></label>
 <label>Authenticator code (staff MFA, if enabled)<input name="mfaCode" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code"/></label>
 <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
 {err&&<p className="err" role="alert">{err}</p>}<button disabled={busy} style={{width:"100%"}}>{busy?"Signing in…":"Sign in"}</button></form>
 <p style={{fontSize:14}}><a href="/forgot-password">Forgot your password?</a></p>
 <p style={{opacity:.75,fontSize:14}}>New here? Google/GitHub sign-in creates an intern account. Staff roles are granted by HR admin only.</p></div>)}
