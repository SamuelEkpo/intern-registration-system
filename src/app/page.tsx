export default function Home(){
 const tracks=["Frontend","Backend","Data","DevOps","Product","Design","AI Automation","Cybersecurity"];
 const features=[["Cohorts & tracks","Intakes grouped by cohort and track, with start and end dates tracked."],
 ["Mentor + HR approval","Two-step review: engineering mentor first, HR confirmation second."],
 ["Agreement / NDA / IP e-sign","Documents generated on approval and signed in-system."],
 ["Access grants & revocation","Email, GitHub, Slack, VPN, equipment and wiki checklists for IT/HR."],
 ["Weekly check-ins & evaluations","Progress notes, midpoint and final evaluations, conversion flag."],
 ["Audit log","Every approval, grant and status change recorded with who and when."]];
 const steps=[["Apply","Submit your application and CV for an open cohort."],
 ["Review","Mentor review, then HR confirmation."],
 ["Sign & onboard","E-sign agreement, NDA and IP assignment; access is provisioned."],
 ["Build & complete","Weekly check-ins, evaluations, completion letter and offboarding."]];
 return(<><section className="hero"><span className="chip">INTERNSHIP PROGRAMME</span>
 <h1>Register. Get onboarded.<br/><em>Start building.</em></h1>
 <p className="muted">Cohort-based registration for an unpaid tech internship programme: application, mentor review, HR approval, e-signed agreements, onboarding access, evaluations and offboarding — fully auditable.</p>
 <p>{tracks.map(t=><span className="pill" key={t}>{t}</span>)}</p>
 <p><a className="btn" href="/apply">Apply for an internship</a> <a className="btn ghost" href="/login">Staff / intern sign in</a></p></section>
 <h2>How it works</h2><div className="steps">{steps.map(([t,d],n)=>
 <div className="card step" key={t}><b>{n+1}</b><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>
 <h2>Inside the system</h2><div className="grid">{features.map(([t,d])=>
 <div className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>
 <div className="card"><h3>Sign in your way</h3>
 <p className="muted">Email and password, or Google / GitHub once configured. New social sign-ins start as intern accounts; HR admin grants staff roles.</p>
 <p><a className="btn ghost" href="/login">Go to sign in</a></p></div></>);}
