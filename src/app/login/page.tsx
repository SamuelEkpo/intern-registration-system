"use client";import {useState} from "react";
export default function Login(){const [err,setErr]=useState("");
 async function submit(e:any){e.preventDefault();const f=new FormData(e.target);
  const r=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:f.get("email"),password:f.get("password")})});
  if(r.ok)location.href="/dashboard";else setErr((await r.json()).error)}
 return(<div className="card" style={{maxWidth:440,margin:"40px auto"}}><h1>Sign in</h1>
 <form onSubmit={submit}><label>Email<input name="email" type="email" required/></label>
 <label>Password<input name="password" type="password" required/></label>
 {err&&<p className="err">{err}</p>}<button>Sign in</button></form></div>)}
