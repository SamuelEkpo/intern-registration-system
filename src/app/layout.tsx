import "./globals.css";
export const metadata={title:"Intern Registration System",description:"Cohort-based intern registration, approval, onboarding and offboarding."};
export default function Root({children}:{children:React.ReactNode}){return(<html lang="en"><body>
<header className="top"><a href="/" className="brand">Intern<span>Reg</span> System</a><nav><a href="/apply">Apply</a><a href="/dashboard">Dashboard</a><a href="/login">Sign in</a></nav></header>
<main className="wrap">{children}</main><footer className="foot">Standalone system — integration-ready for Sterling Technologies.</footer></body></html>)}
