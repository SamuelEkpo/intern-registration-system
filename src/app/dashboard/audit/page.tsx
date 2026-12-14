"use client";import {useEffect,useState} from "react";import {useMe} from "@/components/DashShell";
export default function Audit(){const me=useMe();const [rows,setRows]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/audit").then(async r=>setRows(r.ok?await r.json():[]))},[]);
 if(me&&me.role!=="HR_ADMIN")return(<><h1>Audit log</h1><div className="card"><p>Restricted to HR admin.</p></div></>);
 return(<><h1>Audit log</h1><div className="card" style={{overflowX:"auto"}}><table><thead><tr>
 <th scope="col">When</th><th scope="col">Actor</th><th scope="col">Action</th>
 <th scope="col">Entity</th><th scope="col">Detail</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.id}><td>{new Date(r.createdAt).toLocaleString()}</td>
 <td>{r.actor?`${r.actor.name} (${r.actor.role})`:"system"}</td><td>{r.action}</td>
 <td>{r.entity}</td><td>{r.detail||""}</td></tr>)}</tbody></table>
 {rows.length===0&&<p className="muted">No audit entries loaded.</p>}</div></>);}
