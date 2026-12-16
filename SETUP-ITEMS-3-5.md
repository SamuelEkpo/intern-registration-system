# Intern items 3–5 setup (Samuel hands-on steps)

## 3. Bunny CV storage + CRON
Bunny (needs Samuel account/keys — never paste keys in chat):
1. bunny.net → Storage → Add Storage Zone, name e.g. `sterling-intern-cvs`, region closest to users, **private** (no public pull zone).
2. Copy zone name + Storage Zone password/key.
3. Render → intern-registration-system → Environment: `BUNNY_STORAGE_ZONE`, `BUNNY_STORAGE_KEY`, `BUNNY_STORAGE_HOST=storage.bunnycdn.com`. Save (redeploys).
4. Upload a test CV, download it as HR, confirm it survives a redeploy.
CRON: set the same `CRON_SECRET` in Render Environment and GitHub repo secret (Settings → Secrets → Actions). Daily workflow `.github/workflows/reminders.yml` then calls `/api/reminders` (reminders, overdue reviews, retention, notification retries). HR can also trigger from dashboard.

## 4. Domain, role emails, MFA
Domain (needs purchase/DNS decision): buy/choose domain, Render → Settings → Custom Domains → add e.g. `internships.sterlingtechnologies.dev` (or chosen), add the CNAME Render shows at DNS host, wait for TLS, set `APP_URL=https://<domain>`, update Google/GitHub OAuth redirect URIs + Dex callback.
Role emails: create `privacy@`, `support@`, `internships@` mailboxes/aliases (Google Workspace/Zoho/Cloudflare Email Routing), set `SUPPORT_EMAIL`/`PRIVACY_EMAIL` in Render — privacy/terms/security.txt pick them up. Configure SPF/DKIM/DMARC at DNS host; Brevo sender domain authentication for DKIM.
MFA: implemented. Each staff member: sign in → Dashboard → Security / MFA → Start setup → add secret to authenticator → verify code. Login then requires the 6-digit code.

## 5. Phase 4/5
Reminders/e-sign evidence/retention live in code; schedule needs CRON_SECRET above. Certified e-signature provider is a paid/legal decision — typed-name + hash/IP/UA evidence is current state.
Analytics: HR → Dashboard → Analytics (status/track/cohort, completion, CSV export audited) + AI draft helper (deterministic, human review, no scoring/decisions). External LLM assistance needs an API key + data policy decision.
