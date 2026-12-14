"use client";import {useEffect,useState} from "react";import {usePathname} from "next/navigation";
export function useMe(){const [me,setMe]=useState<any>(null);
 useEffect(()=>{fetch("/api/auth/me").then(async r=>{if(r.status===401)location.href="/login";else setMe(await r.json())})},[]);
 return me;}
export default function DashShell({children}:{children:React.ReactNode}){
 const me=useMe();const path=usePathname();
 const links=[["/dashboard","Overview"],["/dashboard/interns","Interns"],["/dashboard/my","My internship"],
  ["/dashboard/cohorts","Cohorts"],...(me?.role==="HR_ADMIN"?[["/dashboard/users","Users & roles"],["/dashboard/audit","Audit log"]]:[]),
  ["/apply","Apply"],["/","Home"]];
 async function signOut(){await fetch("/api/auth/logout",{method:"POST"});location.href="/login";}
 return(<div className="dash"><aside className="side"><h3>InternReg</h3>
 <p className="side-user">{me?`${me.name} · ${me.role.replaceAll("_"," ")}`:"Loading…"}</p>
 <nav aria-label="Dashboard">{links.map(([href,label])=>
 <a key={href} href={href} className={path===href?"active":""} aria-current={path===href?"page":undefined}>{label}</a>)}</nav>
 <button className="ghost" onClick={signOut}>Sign out</button></aside>
 <section className="dash-main">{children}</section></div>);}
