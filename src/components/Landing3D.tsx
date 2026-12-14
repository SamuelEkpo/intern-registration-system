"use client";
import {useEffect,useRef} from "react";
export default function Landing3D(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=ref.current; if(!el) return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf=0;
  const onMove=(e:PointerEvent)=>{
   const r=el.getBoundingClientRect();
   const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
   cancelAnimationFrame(raf);
   raf=requestAnimationFrame(()=>{el.style.setProperty("--mx",x.toFixed(3));el.style.setProperty("--my",y.toFixed(3));});
  };
  const onScroll=()=>{
   cancelAnimationFrame(raf);
   raf=requestAnimationFrame(()=>{el.style.setProperty("--sy",String(Math.min(window.scrollY,600)));});
  };
  el.addEventListener("pointermove",onMove);
  window.addEventListener("scroll",onScroll,{passive:true});
  return ()=>{el.removeEventListener("pointermove",onMove);window.removeEventListener("scroll",onScroll);cancelAnimationFrame(raf);};
 },[]);
 const tracks=["Frontend","Backend","Data","DevOps","Product","Design","AI Automation","Cybersecurity"];
 const glass=[["Apply","Submit your application and CV for an open cohort.","01"],
  ["Mentor review","Your assigned mentor reviews first — no one else can.","02"],
  ["Onboarding","E-sign agreement, NDA and IP; access provisioned for you.","03"],
  ["Evaluation","Weekly check-ins, midpoint and final evaluations.","04"]];
 const features=[["Cohorts & tracks","Intakes grouped by cohort and track, with start and end dates tracked."],
  ["Mentor + HR approval","Two-step review: engineering mentor first, HR confirmation second."],
  ["Agreement / NDA / IP e-sign","Documents generated on approval and signed in-system."],
  ["Access grants & revocation","Email, GitHub, Slack, VPN, equipment and wiki checklists for IT/HR."],
  ["Weekly check-ins & evaluations","Progress notes, midpoint and final evaluations, conversion flag."],
  ["Audit log","Every approval, grant and status change recorded with who and when."]];
 const life=["Application submitted","Mentor review","HR approval","Account activation","Agreement signing","Onboarding","Active internship","Final evaluation","Completion"];
 return(<div className="landing" ref={ref}>
  <section className="lhero" aria-label="Internship programme introduction">
   <div className="lhero-bg" aria-hidden="true"><span className="orb orb-a"/><span className="orb orb-b"/><span className="lwave"/></div>
   <div className="lhero-copy">
    <span className="lchip">INTERNSHIP PROGRAMME</span>
    <h1>Register.<br/>Get onboarded.<br/><em>Start building.</em></h1>
    <p>Cohort-based registration for an unpaid tech internship: application, mentor review, HR approval, e-signed agreements, onboarding access, evaluations and offboarding — fully auditable.</p>
    <p className="lcta"><a className="btn lpill" href="/apply">Apply for an internship</a>
    <a className="btn lpill lglass-btn" href="/login">Staff / intern sign in</a></p>
    <p className="ltracks">{tracks.map(t=><span className="lpill-tag" key={t}>{t}</span>)}</p>
   </div>
   <div className="lhero-visual" aria-hidden="true">
    <div className="lhero-imgwrap"><img src="/assets/hero-3d.svg" alt="" width={960} height={1200} fetchPriority="high"/></div>
    <span className="lfloat lf-a">Mentor + HR approval</span>
    <span className="lfloat lf-b">E-signed agreements</span>
    <span className="lfloat lf-c">Audit-logged workflow</span>
   </div>
  </section>
  <section className="lglass-row" aria-label="How the journey works">
   {glass.map(([t,d,n])=><article className="lglass" key={t}><span className="lglass-n">{n}</span><h3>{t}</h3><p>{d}</p></article>)}
  </section>
  <section className="lsection"><h2>One lifecycle, tracked end to end</h2>
   <ol className="llife">{life.map((s,i)=><li key={s}><span>{i+1}</span>{s}</li>)}</ol></section>
  <section className="lsection"><h2>Inside the system</h2>
   <div className="grid">{features.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>)}</div></section>
  <section className="lcta-band"><div><h2>Ready to start your internship journey?</h2>
   <p>Apply for an open cohort, or sign in with email, Google or GitHub. New social sign-ins start as intern accounts; HR admin grants staff roles.</p></div>
   <p><a className="btn lpill" href="/apply">Apply now</a> <a className="btn lpill lglass-btn" href="/login">Sign in</a></p></section>
 </div>);
}
