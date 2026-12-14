# Intern Registration System

Standalone, cohort-based registration system for an unpaid tech internship
programme, built from Samuel's spec (Intern Registration System –
Documentation & Analysis, 14 Dec 2026). Integration-ready for the Sterling
Technologies platform; no hard coupling.

## Modules (per spec)
1. **Registration/application** — `/apply`: name, email, phone, university,
   course, graduation year, CV upload (≤5MB), GitHub/portfolio, track,
   cohort, duration.
2. **Approval workflow** — mentor review → HR confirmation; on approval the
   internship agreement, NDA and IP assignment are auto-generated for
   e-signature (typed-name), eligibility notes recorded, intern login created
   with a temporary password emailed via the notification outbox.
3. **Onboarding checklist** — once all 3 documents are signed, access grants
   (email, GitHub, Slack, VPN, equipment, wiki) are created for IT/HR to fulfil.
4. **Mentor/team assignment** — HR assigns; mentors see only their interns.
5. **Project/task tracking** — linked out (GitHub Projects/Jira URL on weekly
   check-ins), midpoint + final evaluations, conversion-pipeline flag.
6. **Attendance** — lightweight daily check-in / leave log.
7. **Admin dashboard** — `/dashboard` with status/track/university filters
   (mentor filter via assignment), cohort overview.
8. **Offboarding** — completion revokes all access, generates completion
   letter (emailed), exit survey, conversion flag.
9. **Notifications** — outbox table; sends via Brevo HTTPS API when
   `BREVO_API_KEY` + `NOTIFY_FROM` are set. `POST /api/reminders` (HR) sends
   end-date and outstanding-document reminders; wire to a cron job.
10. **Security** — scrypt password hashing, HMAC-signed httpOnly session cookie,
    server-side RBAC on every action, audit log of every approval/access/
    status change (`GET /api/audit`, HR only). CVs stored in `uploads/`
    (move to encrypted object storage in production).

Workflow: `APPLIED → APPROVED → ONBOARDED → ACTIVE → COMPLETED/TERMINATED`
(+ `REJECTED`), enforced in `src/lib/workflow.ts` with tests.

## Run locally
```bash
cp .env.example .env   # set DATABASE_URL (Postgres/Neon), AUTH_SECRET, ADMIN_*
npm install
npx prisma db push
npm run db:seed        # creates HR admin from ADMIN_EMAIL/ADMIN_PASSWORD + labelled demo cohort
npm run dev
npm test
```
First login: the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in the environment
(no default password ships in code). HR then creates mentor/IT users via
`POST /api/users`.

## Deploy (Render free + Neon)
`render.yaml` is included: create a Neon Postgres database, set
`DATABASE_URL`/`DIRECT_URL` (pooled/direct), `ADMIN_EMAIL`, `ADMIN_PASSWORD`
in Render env, deploy. Note: Render free disk is ephemeral — CV uploads need
object storage before real applicants use it.

## Sterling integration guide (later)
- **Stack match:** Next.js + Prisma + PostgreSQL, same as Sterling.
- **Auth/SSO:** replace `src/lib/auth.ts` session issuance with Sterling
  OAuth/OIDC (or Dex "Login with Dex"); map Sterling roles →
  HR_ADMIN/MENTOR/INTERN/IT. API routes only depend on `currentUser()`.
- **API:** `POST /api/apply`, `GET /api/interns?status=&track=&university=`,
  `POST /api/interns/:id/action` (mentorReview, hrDecide, sign, grantAccess,
  revokeAccess, assignMentor, activate, evaluate, checkin, attendance,
  complete, terminate, exitSurvey), `GET/POST /api/cohorts`,
  `GET/POST /api/users`, `POST /api/reminders`, `GET /api/audit`.
- **Data mapping to Sterling Academy internships:** Cohort ↔ internship
  programme/cohort, Intern ↔ intern track enrolment, Evaluation ↔ supervisor
  evaluation, Agreement ↔ signed documents, AuditLog ↔ platform audit.
  Certificate issuance stays in Sterling (completion + evaluation rules).
- **Compliance:** confirm unpaid-internship legality locally and set a
  retention/deletion policy for rejected applicants before launch (spec §NFR).

## Reminder scheduler & email (2026-12-14)
- Daily reminders run from GitHub Actions (`.github/workflows/reminders.yml`, 07:00 UTC) calling `POST /api/reminders` with header `x-cron-secret`. Set the **same** `CRON_SECRET` value as a Render env var and a GitHub repo secret. HR can also trigger manually from the dashboard.
- Email sending needs `BREVO_API_KEY` + verified sender `NOTIFY_FROM` set on Render; until then notifications are recorded in the outbox table only.

## Google + GitHub login (OAuth)
Server-side authorization-code flow, no extra dependency. Existing users
(matched by verified provider email or linked provider id) keep their role;
new OAuth users are created as INTERN only — staff roles are granted by HR
admin, never via OAuth. Until credentials are set, the login buttons show
"not configured yet".

Setup (Samuel creates these; secrets go in Render env only, never chat/code):
1. Google: Google Cloud Console → APIs & Services → Credentials → Create
   OAuth client ID (Web application). Authorised redirect URI:
   `https://intern-registration-system.onrender.com/api/auth/google/callback`
   Set Render env `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
2. GitHub: Settings → Developer settings → OAuth Apps → New OAuth App.
   Homepage URL `https://intern-registration-system.onrender.com`,
   Authorization callback URL:
   `https://intern-registration-system.onrender.com/api/auth/github/callback`
   Set Render env `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
3. `APP_URL=https://intern-registration-system.onrender.com` (in render.yaml).

## Structure (2026-12-14 restructure)
- Public: `/` home, `/apply` application, `/login` email + Google/GitHub.
- Dashboard (sidebar, role-aware): `/dashboard` overview KPIs/charts,
  `/dashboard/interns` records + filters + workflow actions,
  `/dashboard/my` intern self view, `/dashboard/cohorts` cohorts
  (HR creates), `/dashboard/users` users & roles (HR only),
  `/dashboard/audit` audit log (HR only).
- Components: `src/components/DashShell.tsx` (sidebar + session),
  `InternCard.tsx` (record + role-gated actions), `ui.tsx` (KPI/ring/chips).
- Design system: navy/blue/teal in `src/app/globals.css`, rounded cards,
  pills, progress rings, focus-visible, skip link, reduced-motion, mobile
  sidebar collapses to a horizontal bar.

## Security / audit remediation (14 Dec 2026)
- Mentor review is restricted to the assigned mentor; HR approval requires prior mentor approval; all workflow transitions validated server-side.
- Login rate limiting: DB-backed failed-attempt counting (5 per email+IP / 20 per IP per 15 min) plus in-memory layer. `AUTH_SECRET` (32+ chars) is required in production — no fallback.
- API input validation on application, cohort, user creation, intern actions and filters.
- Approved interns receive a single-use, 72-hour activation link (token hashed at rest) instead of an emailed temporary password. HR can resend via the `resendActivation` action.
- CV uploads: PDF magic-byte signature check, 5MB cap, random storage names, private storage, download only via authorised `/api/interns/[id]/cv` (HR / assigned mentor / the intern). Set `BUNNY_STORAGE_ZONE` + `BUNNY_STORAGE_KEY` for persistent private object storage; without them CVs live in a private local dir that is ephemeral on Render free tier. Retention: delete CVs for rejected/completed applicants per HR policy.
- Database: Prisma migrations (`prisma/migrations`) applied by `scripts/migrate.mjs` at boot (`migrate deploy`; pre-existing db-push databases are baselined, never wiped). Seed is idempotent (upserts with `update: {}`).
- Notifications: Brevo failures recorded with attempts/lastError/nextRetryAt and retried by the reminders job (max 5 attempts). Audit log stores structured metadata + IP/user-agent.

## Audit findings F-1..F-7 (14 Dec 2026)
- F-1 Server-side auth gate: `src/middleware.ts` verifies the session HMAC (Edge WebCrypto, `src/lib/session-gate.ts`) before any `/dashboard/*` HTML is served — anonymous visitors get a 307 to `/login?next=…`; internal APIs (`/api/interns`, `/api/users`, `/api/audit`, non-GET `/api/cohorts`) return 401. Role checks still run in handlers.
- F-2 `/privacy` (NDPA-aware: data, purpose, CV retention/deletion, rights, contact) and `/terms`; consent tick-boxes on `/apply` enforced server-side, timestamps stored (`consentPrivacyAt`/`consentTermsAt`).
- F-3 Forgot password: `/forgot-password` + login link, `/reset-password`; single-use 60-minute reset tokens hashed at rest (activation pattern), delivered via notification outbox/Brevo, rate-limited, generic response (no account enumeration).
- F-4 Applicant reference (`IRS-YYYY-XXXXXXXX`) stored, returned and shown on submission and in the confirmation email; `/status` lookup by reference + email (POST, rate-limited, minimal stage data); stage-change notifications queued on approve/reject/onboard/activate/complete/terminate.
- F-5 Security headers (HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) via middleware + `next.config.ts`; `/apply` rate-limited per IP/email; CV declared-MIME check added alongside the PDF signature check.
- F-6 Footer contact `samueljackie157@gmail.com` plus Privacy/Terms/Status links on public pages.
- F-7 Per-route metadata/OG, `/icon.svg` favicon, `sitemap.xml`, `robots.txt` (dashboard/API disallowed), labels/autocomplete/aria-live/focus and 44px targets.
- Schema: additive idempotent migration `20261214230000_audit_f1_f7` (reference, consent timestamps, `PasswordResetToken`); existing rows keep NULL reference/consent. Tests: 35 passing.
