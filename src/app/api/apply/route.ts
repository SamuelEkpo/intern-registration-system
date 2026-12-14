import { db } from "@/lib/db"; import { audit, auditMetaFromRequest } from "@/lib/audit";
import { createNotification, deliverNotification } from "@/lib/notify";
import { validateApplication, ValidationError } from "@/lib/validate";
import { isPdfBytes, randomCvStorageName, CV_MAX_BYTES } from "@/lib/upload";
import { storeCv } from "@/lib/storage"; import { NextResponse } from "next/server";
export async function POST(req: Request) {
  try {
    const f = await req.formData();
    const input = validateApplication((k) => String(f.get(k) || "").trim());
    const cohort = input.cohortId
      ? await db.cohort.findUnique({ where: { id: input.cohortId } })
      : await db.cohort.findFirst({ orderBy: { intakeStart: "desc" } });
    if (!cohort) return NextResponse.json({ error: input.cohortId ? "Selected cohort does not exist" : "No cohort is open yet" }, { status: 400 });
    let resumeUrl: string | null = null;
    const cv = f.get("cv") as File | null;
    if (cv && cv.size > 0) {
      if (cv.size > CV_MAX_BYTES) return NextResponse.json({ error: "CV must be under 5MB" }, { status: 400 });
      const bytes = Buffer.from(await cv.arrayBuffer());
      if (!isPdfBytes(bytes)) return NextResponse.json({ error: "CV must be a PDF file" }, { status: 400 });
      resumeUrl = await storeCv(randomCvStorageName(), bytes);
    }
    const { cohortId: _c, ...data } = input;
    const { intern, notificationId } = await db.$transaction(async (tx) => {
      const intern = await tx.intern.create({ data: { ...data, cohortId: cohort.id, resumeUrl, application: { create: {} } } });
      await audit(null, "APPLICATION_SUBMITTED", "Intern", intern.id, intern.email,
        auditMetaFromRequest(req, { track: intern.track, cohortId: cohort.id, hasCv: !!resumeUrl }), tx);
      const n = await createNotification(intern.email, "Application received",
        `Hi ${intern.name}, your application for the ${cohort.name} cohort (${intern.track}) was received.`, tx);
      return { intern, notificationId: n.id };
    });
    await deliverNotification(notificationId);
    return NextResponse.json({ ok: true, id: intern.id });
  } catch (e: any) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: e.code === "P2002" ? "An application with this email already exists" : "Application failed" }, { status: 400 });
  }
}
