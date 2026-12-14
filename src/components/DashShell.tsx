"use client";import {useEffect,useState} from "react";import {usePathname} from "next/navigation";
export function useMe(){const [me,setMe]=useState<any>(null);
 useEffect(()=>{fetch("/api/auth/me").then(async r=>{if(r.status===401)location.href="/login";else setMe(await r.json())})},[]);
 return me;}
type Link=[string,string];
const NAV:Record<string,[string,Link[]][]> ={
 HR_ADMIN:[["Overview",[["/dashboard","Executive dashboard"]]],
  ["People",[["/dashboard/interns","Applicants & interns"],["/dashboard/reviews","Application review"]]],
  ["Programme",[["/dashboard/cohorts","Cohorts & tracks"]]],
  ["Administration",[["/dashboard/provisioning","Access provisioning"],["/dashboard/users","Users & roles"],["/dashboard/audit","Audit log"]]]],
 MENTOR:[["Mentor workspace",[["/dashboard","Overview"],["/dashboard/reviews","Reviews"],["/dashboard/interns","My assigned interns"]]]],
 INTERN:[["My internship",[["/dashboard","Overview"],["/dashboard/my","My profile & documents"]]]],
 IT:[["IT workspace",[["/dashboard","Overview"],["/dashboard/provisioning","Provisioning tasks"],["/dashboard/interns","Intern directory"]]]]};
export default function DashShell({children}:{children:React.ReactNode}){
 const me=useMe();const path=usePathname();const [dark,setDark]=useState(false);
 useEffect(()=>{const t=localStorage.getItem("theme")==="dark";setDark(t);
  document.documentElement.dataset.theme=t?"dark":"light"},[]);
 function toggle(){const t=!dark;setDark(t);localStorage.setItem("theme",t?"dark":"light");
  document.documentElement.dataset.theme=t?"dark":"light";}
 async function signOut(){await fetch("/api/auth/logout",{method:"POST"});location.href="/login";}
 const groups=me?NAV[me.role]||[]:[];
 return(<div className="dash"><aside className="side"><h3>InternReg</h3>
 <p className="side-user">{me?`${me.name} · ${me.role.replaceAll("_"," ")}`:"Loading…"}</p>
 <nav aria-label="Workspace">{groups.map(([g,links])=><div key={g}><h4>{g}</h4>
  {links.map(([href,label])=><a key={href} href={href}
   className={path===href||(href==="/dashboard/interns"&&path.startsWith("/dashboard/interns/"))?"active":""}
   aria-current={path===href?"page":undefined}>{label}</a>)}</div>)}
  <h4>Public</h4><a href="/apply">Apply</a><a href="/">Home</a></nav>
 <button className="ghost" onClick={toggle} aria-pressed={dark}>{dark?"Light theme":"Dark theme"}</button>
 <button className="ghost" onClick={signOut}>Sign out</button></aside>
 <section className="dash-main">{children}</section></div>);}
