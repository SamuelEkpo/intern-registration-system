import { db } from "@/lib/db"; import { currentUser, hashPassword } from "@/lib/auth";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { createNotification, deliverNotification } from "@/lib/notify";
import { assertTransition, agreementBody, completionLetter, canMentorReview, canHrApprove } from "@/lib/workflow";
import { enumValue, requiredString, optionalString, httpUrl, intInRange, ValidationError } from "@/lib/validate";
import { issueActivation as issueActivationLink, appUrl } from "@/lib/activation";
import { randomBytes } from "crypto"; import { NextResponse } from "next/server";
const SYSTEMS = ["EMAIL", "GITHUB", "SLACK", "VPN", "EQUIPMENT", "WIKI"] as const;
const AGREEMENTS = ["INTERNSHIP_AGREEMENT", "NDA", "IP_ASSIGNMENT"] as const;
const DECISIONS = ["APPROVED", "REJECTED"] as const;

// F-4: stage-change notifications to the applicant via the outbox.
async function stageNote(tx: any, intern: any, subject: string, body: string): Promise<string> {
  const ref = intern.reference ? `\n\nYour reference number is ${intern.reference}. You can check your status any time at ${appUrl()}/status.` : "";
  const n = await createNotification(intern.email, subject, body + ref, tx);
  return n.id;
}

async function issueActivation(tx: any, userId: string, intern: any): Promise<string> {
  const act = await issueActivationLink(tx, { userId, email: intern.email,
    subject: "Internship approved — activate your account",
    body: (url) => `Hi ${intern.name}, you are approved. Activate your account and set your password within 72 hours: ${url}\nThen sign your agreement, NDA and IP assignment. This link works once.` });
  return act.notificationId;
}

async function txCertificate(internId: string) {
  const code = "IRS-CERT-" + randomBytes(6).toString("hex").toUpperCase();
  return db.certificate.upsert({ where: { internId }, create: { internId, code }, update: {} });
}
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  let b: any;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  const intern = await db.intern.findUnique({ where: { id },
    include: { application: true, agreements: true, accessGrants: true, mentorAssignment: true } });
  if (!intern) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const isHR = u.role === "HR_ADMIN";
  const isMentor = canMentorReview(u, intern);
  const isSelf = u.role === "INTERN" && intern.email === u.email;
  const isIT = u.role === "IT";
  const meta = auditMetaFromRequest(req, { action: String(b?.action || "") });
  const notificationIds: string[] = [];
  try {
    switch (b.action) {
      case "mentorReview": {
        if (!isMentor) throw new Error("UNAUTHORIZED"); // assigned mentor only
        const decision = enumValue(b.decision, "Decision", DECISIONS);
        if (intern.status !== "APPLIED" || !intern.application)
          throw new ValidationError("Application is not awaiting mentor review");
        await db.$transaction(async (tx) => {
          await tx.application.update({ where: { internId: id },
            data: { mentorDecision: decision, mentorDecidedBy: u.id, mentorDecidedAt: new Date() } });
          await audit(u.id, "MENTOR_REVIEW", "Intern", id, decision, meta, tx);
        });
        break; }
      case "hrDecide": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        const decision = enumValue(b.decision, "Decision", DECISIONS);
        if (!intern.application) throw new ValidationError("No application on file");
        if (decision === "APPROVED" && !canHrApprove(intern.application))
          throw new ValidationError("Mentor approval is required before HR approval");
        assertTransition(intern.status, decision === "APPROVED" ? "APPROVED" : "REJECTED");
        notificationIds.push(...await db.$transaction(async (tx) => {
          await tx.application.update({ where: { internId: id },
            data: { hrDecision: decision, hrDecidedBy: u.id, hrDecidedAt: new Date() } });
          let nid: string | null = null;
          if (decision === "APPROVED") {
            const start = new Date(); const end = new Date(start);
            end.setMonth(end.getMonth() + intern.durationMonths);
            await tx.intern.update({ where: { id }, data: { status: "APPROVED", startDate: start, endDate: end,
              eligibilityNotes: optionalString(b.eligibilityNotes, "Eligibility notes", 1000) } });
            for (const t of AGREEMENTS)
              await tx.agreement.upsert({ where: { internId_type: { internId: id, type: t } },
                create: { internId: id, type: t, body: agreementBody(t, intern.name) }, update: {} });
            let userId = intern.userId;
            if (!userId) {
              // Unusable random password; intern sets their own via activation link.
              const user = await tx.user.create({ data: { name: intern.name, email: intern.email, role: "INTERN",
                passwordHash: await hashPassword(randomBytes(32).toString("hex")) } });
              userId = user.id;
              await tx.intern.update({ where: { id }, data: { userId } });
              nid = await issueActivation(tx, userId, intern);
            }
            if (!nid) nid = await stageNote(tx, intern, "Internship application approved",
              `Hi ${intern.name}, good news — your internship application has been approved. Sign in to sign your agreement, NDA and IP assignment.`);
          } else {
            await tx.intern.update({ where: { id }, data: { status: "REJECTED" } });
            nid = await stageNote(tx, intern, "Internship application update",
              `Hi ${intern.name}, thank you for applying. We are not taking your application forward this time, but you are welcome to apply for a future cohort.`);
          }
          await audit(u.id, "HR_DECIDE", "Intern", id, decision, meta, tx);
          return nid ? [nid] : [];
        }));
        break; }
      case "resendActivation": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        if (!intern.userId) throw new ValidationError("Intern has no account yet");
        notificationIds.push(await db.$transaction(async (tx) => {
          const nid = await issueActivation(tx, intern.userId!, intern);
          await audit(u.id, "ACTIVATION_RESENT", "Intern", id, undefined, meta, tx);
          return nid;
        }));
        break; }
      case "sign": {
        if (!isSelf) throw new Error("UNAUTHORIZED");
        const type = enumValue(b.type, "Agreement type", AGREEMENTS);
        const signatureName = requiredString(b.signatureName, "Signature name", 120);
        if (intern.status !== "APPROVED") throw new ValidationError("Agreements can only be signed after approval");
        notificationIds.push(...await db.$transaction(async (tx) => {
          let nid: string | null = null;
          await tx.agreement.update({ where: { internId_type: { internId: id, type } },
            data: { signedAt: new Date(), signatureName } });
          const all = await tx.agreement.findMany({ where: { internId: id } });
          if (all.length === 3 && all.every((a) => a.signedAt)) {
            assertTransition("APPROVED", "ONBOARDED");
            await tx.intern.update({ where: { id }, data: { status: "ONBOARDED" } });
            for (const s of SYSTEMS)
              await tx.accessGrant.upsert({ where: { internId_system: { internId: id, system: s } },
                create: { internId: id, system: s }, update: {} });
            nid = await stageNote(tx, intern, "You are onboarded",
              `Hi ${intern.name}, all your documents are signed and you are onboarded. We will confirm your start arrangements shortly.`);
          }
          await audit(u.id, "AGREEMENT_SIGNED", "Intern", id, type, meta, tx);
          return nid ? [nid] : [];
        }));
        break; }
      case "grantAccess": case "revokeAccess": {
        if (!(isHR || isIT)) throw new Error("UNAUTHORIZED");
        const system = enumValue(b.system, "System", SYSTEMS);
        await db.accessGrant.update({ where: { internId_system: { internId: id, system } },
          data: b.action === "grantAccess"
            ? { grantedAt: new Date(), grantedBy: u.id, revokedAt: null, revokedBy: null }
            : { revokedAt: new Date(), revokedBy: u.id } });
        await audit(u.id, b.action.toUpperCase(), "Intern", id, system, meta);
        break; }
      case "assignMentor": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        const mentorId = requiredString(b.mentorId, "Mentor", 64);
        const mentor = await db.user.findUnique({ where: { id: mentorId } });
        if (!mentor || mentor.role !== "MENTOR") throw new ValidationError("Selected user is not a mentor");
        const team = optionalString(b.team, "Team", 120) || "Engineering";
        await db.$transaction(async (tx) => {
          await tx.mentorAssignment.upsert({ where: { internId: id },
            create: { internId: id, mentorId, team }, update: { mentorId, team } });
          await audit(u.id, "ASSIGN_MENTOR", "Intern", id, team, meta, tx);
        });
        break; }
      case "activate": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        assertTransition(intern.status, "ACTIVE");
        notificationIds.push(await db.$transaction(async (tx) => {
          await tx.intern.update({ where: { id }, data: { status: "ACTIVE" } });
          const nid = await stageNote(tx, intern, "Your internship is now active",
            `Hi ${intern.name}, your internship is now active. Welcome aboard — check your dashboard for next steps.`);
          await audit(u.id, "ACTIVATE", "Intern", id, undefined, meta, tx);
          return nid;
        }));
        break; }
      case "evaluate": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const type = enumValue(b.type, "Evaluation type", ["MIDPOINT", "FINAL"] as const);
        const score = intInRange(b.score, "Score", 1, 10);
        const notes = requiredString(b.notes, "Notes", 5000);
        await db.$transaction(async (tx) => {
          await tx.evaluation.create({ data: { internId: id, type, score, notes, submittedById: u.id } });
          if (b.conversionFlag === true) await tx.intern.update({ where: { id }, data: { conversionFlag: true } });
          await audit(u.id, "EVALUATE", "Intern", id, type, meta, tx);
        });
        break; }
      case "checkin": {
        if (!isSelf) throw new Error("UNAUTHORIZED");
        const notes = requiredString(b.notes, "Notes", 5000);
        const projectUrl = httpUrl(b.projectUrl, "Project URL");
        await db.weeklyCheckIn.create({ data: { internId: id, weekOf: new Date(), notes, projectUrl } });
        await audit(u.id, "CHECKIN", "Intern", id, undefined, meta);
        break; }
      case "attendance": {
        if (!isSelf) throw new Error("UNAUTHORIZED");
        const type = enumValue(b.type, "Attendance type", ["check-in", "leave"] as const);
        await db.attendanceEntry.create({ data: { internId: id, date: new Date(), type } });
        await audit(u.id, "ATTENDANCE", "Intern", id, type, meta);
        break; }
      case "complete": case "terminate": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        const to = b.action === "complete" ? "COMPLETED" : "TERMINATED";
        assertTransition(intern.status, to);
        notificationIds.push(await db.$transaction(async (tx) => {
          await tx.intern.update({ where: { id }, data: { status: to } });
          await tx.accessGrant.updateMany({ where: { internId: id, revokedAt: null },
            data: { revokedAt: new Date(), revokedBy: u.id } });
          let nid: string | null = null;
          if (to === "COMPLETED") {
            await tx.certificate.upsert({ where: { internId: id },
              create: { internId: id, code: "IRS-CERT-" + randomBytes(6).toString("hex").toUpperCase() }, update: {} });
            const n = await createNotification(intern.email, "Internship completed",
              completionLetter(intern.name, intern.track) + "\n\nPlease complete the exit survey in your dashboard.", tx);
            nid = n.id;
          } else {
            nid = await stageNote(tx, intern, "Internship ended",
              `Hi ${intern.name}, your internship has ended and your access has been revoked. Thank you for your time with us.`);
          }
          await audit(u.id, to, "Intern", id, undefined, meta, tx);
          return nid!;
        }));
        break; }
      case "submitTask": {
        if (!isSelf) throw new Error("UNAUTHORIZED");
        await db.taskSubmission.create({ data: { internId: id,
          title: requiredString(b.title, "Task title", 200),
          notes: requiredString(b.notes, "Submission notes", 5000),
          url: httpUrl(b.url, "Submission URL") } });
        await audit(u.id, "TASK_SUBMITTED", "Intern", id, undefined, meta);
        break; }
      case "assignProject": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const due = b.dueDate ? new Date(b.dueDate) : null;
        if (due && isNaN(+due)) throw new ValidationError("Invalid due date");
        await db.projectAssignment.create({ data: { internId: id,
          title: requiredString(b.title, "Project title", 200),
          description: requiredString(b.description, "Project description", 5000),
          dueDate: due, createdBy: u.id } });
        await audit(u.id, "PROJECT_ASSIGNED", "Intern", id, undefined, meta);
        break; }
      case "issueCertificate": {
        if (!isHR) throw new Error("UNAUTHORIZED");
        if (intern.status !== "COMPLETED") throw new ValidationError("Certificates are issued on completion");
        await txCertificate(id);
        break; }
      case "assignWeeklyTask": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const due = b.dueDate ? new Date(b.dueDate) : null;
        if (due && isNaN(+due)) throw new ValidationError("Invalid due date");
        await db.weeklyTask.create({ data: { internId: id,
          title: requiredString(b.title, "Task title", 200),
          description: requiredString(b.description, "Task description", 5000),
          dueDate: due, assignedBy: u.id } });
        await audit(u.id, "WEEKLY_TASK_ASSIGNED", "Intern", id, undefined, meta);
        break; }
      case "reviewSubmission": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const submissionId = requiredString(b.submissionId, "Submission", 64);
        const status = enumValue(b.status, "Review status", ["APPROVED", "CHANGES_REQUESTED"] as const);
        const sub = await db.taskSubmission.findUnique({ where: { id: submissionId } });
        if (!sub || sub.internId !== id) throw new ValidationError("Submission not found for this intern");
        await db.taskSubmission.update({ where: { id: submissionId }, data: { status,
          feedback: requiredString(b.feedback, "Feedback", 5000),
          score: b.score === undefined || b.score === "" ? null : intInRange(b.score, "Score", 1, 10),
          reviewedBy: u.id, reviewedAt: new Date() } });
        await audit(u.id, "SUBMISSION_REVIEWED", "Intern", id, status, meta);
        break; }
      case "recordAttendance": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const type = enumValue(b.type, "Attendance type", ["present", "absent", "late", "leave"] as const);
        const date = b.date ? new Date(b.date) : new Date();
        if (isNaN(+date)) throw new ValidationError("Invalid date");
        await db.attendanceEntry.create({ data: { internId: id, date, type, status: "RECORDED" } });
        await audit(u.id, "ATTENDANCE_RECORDED", "Intern", id, type, meta);
        break; }
      case "recommendRetention": {
        if (!(isHR || isMentor)) throw new Error("UNAUTHORIZED");
        const recommendation = enumValue(b.recommendation, "Recommendation", ["RETAIN", "CONSIDER", "NOT_RECOMMENDED"] as const);
        const note = requiredString(b.note, "Retention note", 2000);
        await db.intern.update({ where: { id }, data: {
          retentionRecommendation: recommendation + ": " + note,
          conversionFlag: recommendation === "RETAIN" } });
        await audit(u.id, "RETENTION_RECOMMENDED", "Intern", id, recommendation, meta);
        break; }
      case "exitSurvey": {
        if (!isSelf) throw new Error("UNAUTHORIZED");
        const text = requiredString(b.text, "Exit survey", 5000);
        await db.intern.update({ where: { id }, data: { exitSurvey: text } });
        await audit(u.id, "EXIT_SURVEY", "Intern", id, undefined, meta);
        break; }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    for (const nid of notificationIds) await deliverNotification(nid);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const status = e.message === "UNAUTHORIZED" ? 403 : 400;
    return NextResponse.json({ error: e.message }, { status });
  }
}
