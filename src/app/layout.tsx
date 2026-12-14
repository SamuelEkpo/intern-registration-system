import "./globals.css";
export const metadata={title:"Intern Registration System",description:"Cohort-based intern registration, approval, onboarding and offboarding."};
export default function Root({children}:{children:React.ReactNode}){return(<html lang="en"><body><a className="skip" href="#main">Skip to content</a>
<header className="top"><a href="/" className="brand">Intern<span>Reg</span> System</a><nav aria-label="Primary"><a href="/apply">Apply</a><a href="/dashboard">Dashboard</a><a href="/login">Sign in</a></nav></header>
<main className="wrap" id="main">{children}</main><footer className="foot">Standalone system — integration-ready for Sterling Technologies.</footer></body></html>)}
