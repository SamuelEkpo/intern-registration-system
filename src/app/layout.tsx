import "./globals.css";
import type { Metadata, Viewport } from "next";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0B1F35" };

const SITE = process.env.APP_URL || "https://intern-registration-system.onrender.com";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Intern Registration System — Sterling Technologies",
    template: "%s — Intern Registration System" },
  description: "Apply for a Sterling Technologies internship cohort, track your application, and complete onboarding.",
  openGraph: { type: "website", siteName: "Intern Registration System",
    title: "Intern Registration System — Sterling Technologies",
    description: "Cohort-based intern registration, approval, onboarding and offboarding.",
    images: [{ url: "/assets/hero-3d.svg", alt: "Intern Registration System" }] },
  twitter: { card: "summary_large_image",
    title: "Intern Registration System — Sterling Technologies",
    description: "Cohort-based intern registration, approval, onboarding and offboarding." },
  icons: { icon: "/icon.svg" },
  robots: { index: true, follow: true },
};

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB"><body>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a href="/" className="brand">Intern<span>Reg</span> System</a>
        <nav aria-label="Primary">
          <a href="/apply">Apply</a><a href="/status">Check status</a>
          <a href="/dashboard">Dashboard</a><a href="/login">Sign in</a>
        </nav>
      </header>
      <main className="wrap" id="main" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <p>Intern Registration System — a Sterling Technologies internship programme.</p>
        <nav aria-label="Footer">
          <a href="/apply">Apply</a> · <a href="/status">Check application status</a> ·{" "}
          <a href="/privacy">Privacy Notice</a> · <a href="/terms">Terms of Use</a>
        </nav>
        <p>Questions? Contact us at <a href="mailto:samueljackie157@gmail.com">samueljackie157@gmail.com</a>.</p>
      </footer>
    </body></html>
  );
}
