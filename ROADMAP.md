# Intern Registration System — Roadmap (Samuel, 2026-12-16)

## Phase 1 — UI, application, authentication ✅
Landing, apply form with consent, status lookup, email/password + Google/GitHub OAuth,
activation/reset links, dashboard auth gate, security headers.

## Phase 2 — HR dashboard & applicant management ✅
Executive dashboard, people directory (search/filter/sort), application review
(mentor-then-HR), cohorts/tracks, users & roles, access provisioning, audit log.

## Phase 3 — Intern & mentor portals ✅ (this build)
Intern: personal profile, department/team + assigned mentor, start/end dates,
weekly task submissions, learning resources, project assignments,
attendance/check-in, performance feedback, certificate on completion, progress tracker.
Mentor (InternReg mentorship portal — navy sidebar, cohort selector, KPI/pipeline/activity/upcoming/assigned cards): assigned interns, assign weekly tasks/projects,
review submissions with score + feedback, record attendance, midpoint/final
(end-of-internship) evaluations, retention recommendation.

## Phase 4 — Automation, notifications, e-signatures ✅ code (schedule/keys pending Samuel)
Already partial: Brevo email notifications, typed-name agreement/NDA/IP signing,
reminder endpoint. Remaining: scheduled reminders live (CRON_SECRET + workflow),
certified e-signature provider if required, automated access provisioning,
persistent CV storage (Bunny keys), Dex login integration.

## Phase 5 — Analytics, reporting, AI ✅ (draft helper; external LLM pending decision)
Cohort/track analytics exports, completion/retention reporting, evaluation trends,
and AI assistance (e.g. application summaries, feedback drafting) with human review.
No AI scores or fake analytics until real data volume justifies it.
