export default function Home(){const tracks=["Frontend","Backend","Data","DevOps","Product","Design","AI Automation","Cybersecurity"];
return(<><section className="hero"><span className="chip">INTERNSHIP PROGRAMME</span>
<h1>Register. Get onboarded.<br/><em>Start building.</em></h1>
<p className="muted">Cohort-based registration for an unpaid tech internship programme: application, mentor review, HR approval, e-signed agreements, onboarding access, evaluations and offboarding — fully auditable.</p>
<p>{tracks.map(t=><span className="pill" key={t}>{t}</span>)}</p>
<p><a className="btn" href="/apply">Apply for an internship</a> <a className="btn ghost" href="/login">Staff / intern sign in</a></p></section>
<div className="grid">{["Cohorts & tracks","Mentor + HR approval","Agreement / NDA / IP e-sign","Access grants & revocation","Weekly check-ins & evaluations","Audit log"].map(x=><div className="card" key={x}><h3>{x}</h3></div>)}</div></>)}
