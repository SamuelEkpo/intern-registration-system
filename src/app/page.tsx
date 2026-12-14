export default function Home(){return(<><section className="hero"><h1>Intern Registration System</h1>
<p className="muted">Cohort-based registration for an unpaid tech internship programme: application, mentor review, HR approval, e-signed agreements, onboarding access, evaluations and offboarding — fully auditable.</p>
<p><a href="/apply"><button>Apply for an internship</button></a> <a href="/login"><button className="ghost">Staff / intern sign in</button></a></p></section>
<div className="grid">{["Cohorts & tracks","Mentor + HR approval","Agreement / NDA / IP e-sign","Access grants & revocation","Weekly check-ins & evaluations","Audit log"].map(x=><div className="card" key={x}><h3>{x}</h3></div>)}</div></>)}
