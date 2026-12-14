import { db } from "@/lib/db"; import { audit, auditMetaFromRequest } from "@/lib/audit";
import { createNotification, deliverNotification } from "@/lib/notify";
import { validateApplication, validateConsent, ValidationError } from "@/lib/validate";
import { isPdfBytes, isAllowedCvMime, randomCvStorageName, CV_MAX_BYTES } from "@/lib/upload";
import { storeCv } from "@/lib/storage"; import { NextResponse } from "next/server";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { newReference } from "@/lib/applicant";

const appUrl = () => (process.env.APP_URL || "https://intern-registration-system.onrender.com").replace(/\/$/, "");

export async function POST(req: Request) {
  try {
    // F-5: rate-limit applications per IP and per email.
    const ip = clientIp(req);
    if (hitRateLimit(`apply:ip:${ip}`, 10, 60 * 60 * 1000))
      return NextResponse.json({ error: "Too many applications from this connection. Please try again later." },
        { status: 429, headers: { "retry-after": "3600" } });
    const f = await req.formData();
    const get = (k: string) => String(f.get(k) || "").trim();
    // F-2: consent enforced server-side before anything is stored.
    validateConsent(get);
    const input = validateApplication(get);
    if (hitRateLimit(`apply:email:${input.email}`, 3, 60 * 60 * 1000))
      return NextResponse.json({ error: "Too many applications for this email address. Please try again later." },
        { status: 429, headers: { "retry-after": "3600" } });
    const cohort = input.cohortId
      ? await db.cohort.findUnique({ where: { id: input.cohortId } })
      : await db.cohort.findFirst({ orderBy: { intakeStart: "desc" } });
    if (!cohort) return NextResponse.json({ error: input.cohortId ? "Selected cohort does not exist" : "No cohort is open yet" }, { status: 400 });
    let resumeUrl: string | null = null;
    const cv = f.get("cv") as File | null;
    if (cv && cv.size > 0) {
      if (cv.size > CV_MAX_BYTES) return NextResponse.json({ error: "CV must be under 5MB" }, { status: 400 });
      if (!isAllowedCvMime(cv.type)) return NextResponse.json({ error: "CV must be a PDF file" }, { status: 400 });
      const bytes = Buffer.from(await cv.arrayBuffer());
      if (!isPdfBytes(bytes)) return NextResponse.json({ error: "CV must be a PDF file" }, { status: 400 });
      resumeUrl = await storeCv(randomCvStorageName(), bytes);
    }
    const { cohortId: _c, ...data } = input;
    const now = new Date();
    // F-4: applicant reference number (retry on the vanishingly rare clash).
    let reference = newReference(now);
    for (let i = 0; i < 5 && await db.intern.findUnique({ where: { reference } }); i++)
      reference = newReference(now);
    const { intern, notificationId } = await db.$transaction(async (tx) => {
      const intern = await tx.intern.create({ data: { ...data, cohortId: cohort.id, resumeUrl,
        reference, consentPrivacyAt: now, consentTermsAt: now, application: { create: {} } } });
      await audit(null, "APPLICATION_SUBMITTED", "Intern", intern.id, intern.email,
        auditMetaFromRequest(req, { track: intern.track, cohortId: cohort.id, hasCv: !!resumeUrl, reference }), tx);
      const n = await createNotification(intern.email, "Application received",
        `Hi ${intern.name}, your application for the ${cohort.name} cohort (${intern.track}) was received.\n\nYour reference number is ${reference}. Keep it safe — you can check your application status any time at ${appUrl()}/status using this reference and your email address.`, tx);
      return { intern, notificationId: n.id };
    });
    await deliverNotification(notificationId);
    return NextResponse.json({ ok: true, reference: intern.reference });
  } catch (e: any) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: e.code === "P2002" ? "An application with this email already exists" : "Application failed" }, { status: 400 });
  }
}
