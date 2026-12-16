import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for applying to and taking part in the Sterling Technologies internship programme through the Intern Registration System.",
};

export default function Terms() {
  return (
    <article className="card legal">
      <h1>Terms of Use</h1>
      <p className="muted">Effective 14 December 2026. These terms cover use of the Intern
      Registration System for the Sterling Technologies internship programme. By applying or
      signing in, you agree to them. Our <a href="/privacy">Privacy Notice</a> explains how
      your data is handled.</p>

      <h2>The programme</h2>
      <p>This system manages applications and onboarding for cohort-based internships. An
      application does not guarantee a place: applications are reviewed by an assigned mentor
      and decided by HR, and places depend on cohort capacity. Internships offered through
      this programme are training placements and are <strong>unpaid</strong>, unless a
      specific offer made to you in writing says otherwise. Taking part does not create an
      employment relationship and does not guarantee future employment.</p>

      <h2>Your application</h2>
      <ul>
        <li>Give accurate, current information, and only apply with your own details and CV.</li>
        <li>Keep your reference number and account credentials private; you are responsible
        for activity under your account.</li>
        <li>One application per person per cohort. We may close duplicate or misleading
        applications.</li>
      </ul>

      <h2>If you are approved</h2>
      <p>You will be asked to activate your account and acknowledge the internship agreement,
      confidentiality (NDA) and IP-assignment documents in the system by typing your full
      name. That typed-name acknowledgement records your agreement within this system; it is
      not a certified electronic-signature service. The documents themselves govern matters
      such as confidentiality, intellectual property, conduct and how the internship may end.
      Access to programme systems is granted for the internship only and is revoked when it
      ends.</p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Do not attempt to access other people&rsquo;s applications or accounts, probe or
        disrupt the system, or upload anything other than your own CV (PDF) where asked.</li>
        <li>Do not use programme access or information for anything outside the internship.</li>
      </ul>
      <p>We may suspend or close accounts, and end an internship, for misuse or breach of
      these terms or the signed documents.</p>

      <h2>Availability and changes</h2>
      <p>We aim to keep the system available but do not guarantee uninterrupted service;
      cohorts, tracks and programme details may change. We may update these terms and will
      change the effective date above when we do; continued use after an update means you
      accept the revised terms.</p>

      <h2>Contact and governing law</h2>
      <p>Questions about these terms:{" "}
      <a href={`mailto:${process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}`}>{process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}</a>. The programme
      is operated from Nigeria, and these terms are governed by Nigerian law.</p>
    </article>
  );
}
