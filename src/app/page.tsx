export default function Home(){return(<><section className="hero"><h1>Intern Registration System</h1>
<p className="muted">Cohort-based registration for an unpaid tech internship programme: application, mentor review, HR approval, e-signed agreements, onboarding access, evaluations and offboarding — fully auditable.</p>
<p><a className="btn" href="/apply">Apply for an internship</a> <a className="btn ghost" href="/login">Staff / intern sign in</a></p></section>
<div className="grid">{["Cohorts & tracks","Mentor + HR approval","Agreement / NDA / IP e-sign","Access grants & revocation","Weekly check-ins & evaluations","Audit log"].map(x=><div className="card" key={x}><h3>{x}</h3></div>)}</div></>)}
