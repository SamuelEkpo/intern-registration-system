"use client";import {useEffect,useState} from "react";
export default function Page(){const [enabled,setEnabled]=useState<boolean|null>(null),[setup,setSetup]=useState<any>(null),[code,setCode]=useState(""),[password,setPassword]=useState(""),[msg,setMsg]=useState("");
 useEffect(()=>{fetch("/api/auth/mfa").then(r=>r.json()).then(d=>setEnabled(!!d.enabled))},[]);
 async function post(body:any){const r=await fetch("/api/auth/mfa",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Failed");return d}
 return <main className="card" style={{maxWidth:720,margin:"24px auto"}}><h1>Staff security — MFA</h1>
 <p>Authenticator-app (TOTP) second factor for HR, mentor and IT accounts. Status: <b>{enabled===null?"Loading…":enabled?"Enabled":"Not enabled"}</b></p>
 {msg&&<p role="status">{msg}</p>}
 {!enabled&&!setup&&<button onClick={async()=>{try{setSetup(await post({action:"setup"}))}catch(e:any){setMsg(e.message)}}}>Start MFA setup</button>}
 {setup&&<div><p>Add this secret to Google Authenticator / Authy / 1Password, then enter the 6-digit code:</p>
 <p><code style={{wordBreak:"break-all"}}>{setup.secret}</code></p><p><a href={setup.otpauthUrl}>Open in authenticator app</a></p>
 <label>6-digit code<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)}/></label>
 <button onClick={async()=>{try{await post({action:"verify",code});setEnabled(true);setSetup(null);setMsg("MFA enabled. You will need a code at sign-in.")}catch(e:any){setMsg(e.message)}}}>Verify and enable</button></div>}
 {enabled&&<div><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
 <label>6-digit code<input inputMode="numeric" value={code} onChange={e=>setCode(e.target.value)}/></label>
 <button onClick={async()=>{try{await post({action:"disable",password,code});setEnabled(false);setMsg("MFA disabled.")}catch(e:any){setMsg(e.message)}}}>Disable MFA</button></div>}
 </main>}
