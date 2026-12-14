"use client";import {useEffect,useState} from "react";import {useMe} from "@/components/DashShell";
export default function Users(){const me=useMe();const [users,setUsers]=useState<any[]>([]);const [msg,setMsg]=useState("");
 const load=()=>fetch("/api/users").then(async r=>setUsers(r.ok?await r.json():[]));
 useEffect(()=>{load()},[]);
 async function create(e:any){e.preventDefault();const f=new FormData(e.target);
  const r=await fetch("/api/users",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({name:f.get("name"),email:f.get("email"),role:f.get("role"),password:f.get("password")})});
  const d=await r.json().catch(()=>({}));setMsg(r.ok?"User created.":(d.error||"Could not create user"));
  if(r.ok){e.target.reset();load()}}
 if(me&&me.role!=="HR_ADMIN")return(<><h1>Users & roles</h1><div className="card">
 <p>Restricted to HR admin. Staff roles (mentor, IT, HR) are granted here — never via Google/GitHub sign-in.</p></div></>);
 return(<><h1>Users & roles</h1><div className="card"><table><thead><tr>
 <th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th></tr></thead>
 <tbody>{users.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td>
 <td><span className="chip">{u.role.replaceAll("_"," ")}</span></td></tr>)}</tbody></table>
 {users.length===0&&<p className="muted">No users loaded.</p>}</div>
 <div className="card"><h3>Create staff user</h3><form onSubmit={create}><div className="grid">
 <label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label>
 <label>Role<select name="role"><option>MENTOR</option><option>IT</option><option>HR_ADMIN</option><option>INTERN</option></select></label>
 <label>Temporary password<input name="password" type="password" required minLength={8}/></label></div>
 {msg&&<p className="ok">{msg}</p>}<button>Create user</button></form></div></>);}
