import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "What personal data the Intern Registration System collects, why, how long CVs are kept, and your rights under Nigeria's Data Protection Act 2023.",
};

export default function Privacy() {
  return (
    <article className="card legal">
      <h1>Privacy Notice</h1>
      <p className="muted">Effective 14 December 2026. This notice explains how personal data is
      handled in the Intern Registration System, the application and onboarding system for the
      Sterling Technologies internship programme. It is written with Nigeria&rsquo;s Data
      Protection Act 2023 (NDPA) in mind.</p>

      <h2>Who is responsible for your data</h2>
      <p>The programme team operating this system decides why and how your data is used.
      For any privacy question or request, contact{" "}
      <a href={`mailto:${process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}`}>{process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}</a>.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Application details:</strong> your name, email address, phone number,
        university, course of study, graduation year, chosen track and cohort, preferred
        duration, and an optional GitHub/portfolio link.</li>
        <li><strong>Your CV</strong>, if you upload one (PDF, up to 5MB).</li>
        <li><strong>Account details</strong> if you are approved or sign in: name, email,
        role, a securely hashed password (never the password itself), and — if you choose
        Google or GitHub sign-in — the account identifier those providers return to us.</li>
        <li><strong>Programme records</strong> during an internship: signed agreement
        acknowledgements, mentor assignment, evaluations, attendance/check-ins you submit,
        access-provisioning checklists, and an audit log of key actions (including IP
        address and browser type) for security and accountability.</li>
        <li><strong>Notification records:</strong> emails we queue or send you about your
        application and internship stages.</li>
      </ul>
      <p>We do not ask for, and you should not send, bank details, government ID numbers, or
      other sensitive documents through this system unless we specifically request them
      through a separate, explained process.</p>

      <h2>Why we use it</h2>
      <ul>
        <li>To receive, review and decide internship applications (mentor review, then HR decision).</li>
        <li>To contact you about your application, onboarding, and internship stages.</li>
        <li>To run the internship itself: agreements, mentoring, evaluations, access provisioning and completion records.</li>
        <li>To keep the system secure (sign-in protection, rate limiting, audit logging).</li>
      </ul>
      <p>We rely on your consent when you submit an application (you confirm this with the
      tick-boxes on the application form), and on our legitimate interest in running and
      securing the programme. We do not sell personal data, and we do not use it for
      advertising.</p>

      <h2>Who can see it</h2>
      <p>Your application is visible to the HR admin and to the mentor assigned to review it.
      Programme records are visible to staff with a role-based need (HR, your mentor, IT for
      access provisioning) and to you. Service providers that process data on our behalf
      include our hosting and database providers, our email delivery provider (Brevo, when
      configured), private file storage for CVs (Bunny Storage, when configured), and
      Google/GitHub if you choose their sign-in. CVs are stored under random file names and
      are only downloadable by authorised staff — there is no public CV link.</p>

      <h2>How long we keep it, including CVs</h2>
      <ul>
        <li><strong>Unsuccessful or withdrawn applications:</strong> we aim to delete the
        application and CV within 12 months of the decision or the end of the cohort you
        applied to, whichever is later. You may ask for earlier deletion at any time (see
        your rights below) and we will delete your CV and application unless we must keep a
        minimal record for a legal or security reason, in which case we will tell you.</li>
        <li><strong>Completed internships:</strong> programme records (agreements,
        evaluations, completion) are kept as our record of the internship; you may still
        request deletion of your CV.</li>
        <li><strong>Security logs</strong> (sign-in attempts, audit log) are kept only as
        long as needed for security and accountability.</li>
      </ul>
      <p>Deletion is carried out by the programme team on request or during periodic
      clean-ups; it is not yet fully automated, so please email us if you want your data
      removed sooner.</p>

      <h2>Your rights</h2>
      <p>Under the NDPA you may ask to access your data, correct it, delete it, restrict or
      object to its use, and withdraw consent. Email{" "}
      <a href={`mailto:${process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}`}>{process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}</a> from the
      address you applied with and we will respond. If you believe your data has been
      mishandled, you may also complain to the Nigeria Data Protection Commission.</p>

      <h2>Cookies and security</h2>
      <p>We use one essential, HTTP-only session cookie to keep you signed in. We do not use
      advertising or tracking cookies. Passwords are hashed, activation and password-reset
      links are single-use and expire, uploads are checked to be genuine PDFs, and access
      is role-based. No system is perfectly secure, but we take reasonable steps to protect
      your data.</p>

      <h2>Changes</h2>
      <p>If this notice changes materially, we will update the effective date above and,
      where appropriate, notify applicants and interns by email.</p>
    </article>
  );
}
