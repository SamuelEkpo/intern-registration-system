"use client";import {useEffect,useState} from "react";import {usePathname} from "next/navigation";
export function useMe(){const [me,setMe]=useState<any>(null);
 useEffect(()=>{fetch("/api/auth/me").then(async r=>{if(r.status===401)location.href="/login";else setMe(await r.json())})},[]);
 return me;}
type Link=[string,string,string];
const NAV:Record<string,Link[]> ={
 HR_ADMIN:[["/dashboard/mentor","Mentor portal","⬢"],["/dashboard","Dashboard","▦"],["/dashboard/interns","Applicants & interns","◎"],["/dashboard/reviews","Application review","▤"],["/dashboard/cohorts","Cohorts & tracks","◉"],["/dashboard/provisioning","Access provisioning","⬢"],["/dashboard/users","Users & roles","⚙"],["/dashboard/audit","Audit log","☰"],["/dashboard/analytics","Analytics","▥"],["/dashboard/security","Security / MFA","⚿"]],
 MENTOR:[["/dashboard/mentor","Mentor portal","⬢"],["/dashboard","Dashboard","▦"],["/dashboard/reviews","Reviews","▤"],["/dashboard/interns","My assigned interns","◎"],["/dashboard/security","Security / MFA","⚿"]],
 INTERN:[["/dashboard","Dashboard","▦"],["/dashboard/my","My profile & documents","◎"]],
 IT:[["/dashboard","Dashboard","▦"],["/dashboard/provisioning","Provisioning tasks","⬢"],["/dashboard/interns","Intern directory","◎"],["/dashboard/security","Security / MFA","⚿"]]};
export default function DashShell({children}:{children:React.ReactNode}){
 const me=useMe();const path=usePathname();const [dark,setDark]=useState(false);const [q,setQ]=useState("");
 useEffect(()=>{const t=localStorage.getItem("theme")==="dark";setDark(t);
  document.documentElement.dataset.theme=t?"dark":"light"},[]);
 function toggle(){const t=!dark;setDark(t);localStorage.setItem("theme",t?"dark":"light");
  document.documentElement.dataset.theme=t?"dark":"light";}
 async function signOut(){await fetch("/api/auth/logout",{method:"POST"});location.href="/login";}
 const links=me?NAV[me.role]||[]:[];
 // Mentor portal carries its own InternReg sidebar (Samuel reference).
 if(path==="/dashboard/mentor"&&me&&["MENTOR","HR_ADMIN"].includes(me.role))return <>{children}</>;
 const initials=(me?.name||"?").split(" ").map((x:string)=>x[0]).slice(0,2).join("").toUpperCase();
 return(<div className="dash pastel-dash">
  <aside className="rail" aria-label="Workspace">
   <a className="rail-logo" href="/dashboard" aria-label="Intern Registration dashboard">✦</a>
   <nav>{links.map(([href,label,icon])=><a key={href} href={href} title={label} aria-label={label}
     className={path===href||(href==="/dashboard/interns"&&path.startsWith("/dashboard/interns/"))?"active":""}
     aria-current={path===href?"page":undefined}><span aria-hidden="true">{icon}</span><em>{label}</em></a>)}
    <a href="/apply" title="Apply" aria-label="Apply"><span aria-hidden="true">＋</span><em>Apply</em></a>
    <a href="/" title="Home" aria-label="Home"><span aria-hidden="true">⌂</span><em>Home</em></a></nav>
   <div className="rail-foot">
    <button onClick={toggle} aria-pressed={dark} title={dark?"Light theme":"Dark theme"} aria-label={dark?"Light theme":"Dark theme"}>{dark?"☀":"☾"}</button>
    <button onClick={signOut} title="Sign out" aria-label="Sign out">↪</button>
    <span className="avatar" title={me?`${me.name} · ${me.role.replaceAll("_"," ")}`:"Loading"}>{initials}</span>
   </div></aside>
  <section className="dash-main">
   <div className="dash-top">
    <form className="dash-search" action="/dashboard/interns" method="get" role="search">
     <span aria-hidden="true">⌕</span>
     <input name="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search interns, tracks, mentors…" aria-label="Search dashboard"/>
    </form>
    <div className="dash-profile"><span className="avatar">{initials}</span>
     <span><b>{me?.name||"Loading…"}</b><small>{me?me.role.replaceAll("_"," "):""}</small></span></div>
   </div>
   {children}</section>
  <nav className="mobile-nav" aria-label="Workspace mobile">
   {links.map(([href,label,icon])=><a key={href} href={href}
     className={path===href||(href==="/dashboard/interns"&&path.startsWith("/dashboard/interns/"))?"active":""}
     aria-current={path===href?"page":undefined}><span aria-hidden="true">{icon}</span>
     <em>{label.replace("Applicants & interns","Interns").replace("Application review","Reviews")
       .replace("Cohorts & tracks","Cohorts").replace("Access provisioning","Access")
       .replace("Provisioning tasks","Access").replace("Users & roles","Users")
       .replace("Audit log","Audit").replace("Mentor portal","Mentor")
       .replace("My assigned interns","Interns").replace("Intern directory","Interns")
       .replace("My profile & documents","Profile")}</em></a>)}
   <button onClick={signOut} aria-label="Sign out"><span aria-hidden="true">↪</span><em>Sign out</em></button>
  </nav></div>);}
