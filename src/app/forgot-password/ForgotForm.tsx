"use client";import {useState} from "react";
export default function ForgotForm(){
 const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:any){e.preventDefault();setBusy(true);setMsg("");
  const f=new FormData(e.target);
  try{const r=await fetch("/api/auth/forgot-password",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({email:f.get("email")})});const d=await r.json().catch(()=>({}));
   setMsg(r.ok?(d.message||"If an account exists for that email address, a password-reset link has been sent."):(d.error||"Something went wrong. Please try again."));
  }catch{setMsg("Network error — please try again.")}setBusy(false)}
 return(<div className="card" style={{maxWidth:440,margin:"40px auto"}}><h1>Forgot your password?</h1>
 <p className="muted">Enter the email address on your account and we will send you a link to set a new password. The link works once and expires in 60 minutes.</p>
 <form onSubmit={submit}><label>Email address<input name="email" type="email" autoComplete="email" required/></label>
 {msg&&<p role="status" aria-live="polite">{msg}</p>}
 <button disabled={busy} style={{width:"100%"}}>{busy?"Sending…":"Send reset link"}</button></form>
 <p style={{fontSize:14}}><a href="/login">Back to sign in</a></p></div>)}
