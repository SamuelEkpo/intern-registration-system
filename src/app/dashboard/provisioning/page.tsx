"use client";import {useEffect,useState} from "react";
import {act,StatusChip} from "@/components/ui";import {useMe} from "@/components/DashShell";
export default function Provisioning(){const me=useMe();const [interns,setInterns]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/interns").then(async r=>{if(r.ok)setInterns(await r.json())})},[]);
 const tasks=interns.flatMap(i=>(i.accessGrants||[]).map((g:any)=>({i,g})));
 const pending=tasks.filter(t=>!t.g.grantedAt&&!t.g.revokedAt);
 return(<><h1>Access provisioning</h1>
 <p className="muted">Email, GitHub, Slack, VPN, equipment and wiki grants. {pending.length} pending.</p>
 <div className="card"><div className="table-wrap"><table><thead><tr><th scope="col">Intern</th>
 <th scope="col">System</th><th scope="col">State</th><th scope="col">Actions</th></tr></thead><tbody>
 {tasks.map(({i,g})=><tr key={g.id}><td><a href={`/dashboard/interns/${i.id}`}>{i.name}</a>
 <br/><StatusChip status={i.status}/></td><td>{g.system}</td>
 <td>{g.revokedAt?"Revoked":g.grantedAt?"Granted":"Pending"}</td>
 <td>{(me?.role==="IT"||me?.role==="HR_ADMIN")&&<>
 <button onClick={()=>act(i.id,{action:"grantAccess",system:g.system})}>Grant</button>
 <button className="ghost" onClick={()=>act(i.id,{action:"revokeAccess",system:g.system})}>Revoke</button></>}</td></tr>)}
 </tbody></table></div>
 {tasks.length===0&&<p className="muted">No access grants yet — they are created after agreements are signed.</p>}</div></>);}
