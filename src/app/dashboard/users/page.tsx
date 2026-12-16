"use client";import {useEffect,useState} from "react";import {useMe} from "@/components/DashShell";
export default function Users(){const me=useMe();const [users,setUsers]=useState<any[]>([]);const [msg,setMsg]=useState("");const [link,setLink]=useState("");
 const load=()=>fetch("/api/users").then(async r=>setUsers(r.ok?await r.json():[]));
 useEffect(()=>{load()},[]);
 async function create(e:any){e.preventDefault();const f=new FormData(e.target);
  const r=await fetch("/api/users",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({name:f.get("name"),email:f.get("email"),role:f.get("role")})});
  const d=await r.json().catch(()=>({}));
  if(r.ok){setMsg("User created. Forward this single-use activation link (expires in 72 hours) — they set their own password:");setLink(d.activationUrl||"");e.target.reset();load()}
  else{setMsg(d.error||"Could not create user");setLink("")}}
 async function resend(u:any){const r=await fetch(`/api/users/${u.id}/resend-activation`,{method:"POST"});
  const d=await r.json().catch(()=>({}));
  if(r.ok){setMsg(`New activation link for ${u.name} (previous link invalidated, expires in 72 hours):`);setLink(d.activationUrl||"");load()}
  else{setMsg(d.error||"Could not resend activation link");setLink("")}}
 if(me&&me.role!=="HR_ADMIN")return(<><h1>Users & roles</h1><div className="card">
 <p>Restricted to HR admin. Staff roles (mentor, IT, HR) are granted here — never via Google/GitHub sign-in.</p></div></>);
 return(<><h1>Users & roles</h1><div className="card"><div className="table-wrap"><table><thead><tr>
 <th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col"></th></tr></thead>
 <tbody>{users.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td>
 <td><span className="chip">{u.role.replaceAll("_"," ")}</span></td>
 <td>{u.activationPending?<span className="chip">Activation pending</span>:<span className="muted">Active</span>}</td>
 <td>{u.role!=="INTERN"&&<button type="button" onClick={()=>resend(u)}>Resend activation link</button>}</td></tr>)}</tbody></table></div>
 {users.length===0&&<p className="muted">No users loaded.</p>}</div>
 <div className="card"><h3>Create staff user</h3>
 <p className="muted">No temporary password: they receive a single-use activation link (valid 72 hours) and set their own password.</p>
 <form onSubmit={create}><div className="grid">
 <label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label>
 <label>Role<select name="role"><option>MENTOR</option><option>IT</option><option>HR_ADMIN</option></select></label>
 </div>
 {msg&&<p className="ok">{msg}</p>}
 {link&&<p><input readOnly value={link} aria-label="Activation link" style={{width:"100%"}} onFocus={e=>e.target.select()}/></p>}
 <button>Create user & get activation link</button></form></div></>);}
