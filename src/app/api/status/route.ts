import { db } from "@/lib/db";
import { isEmail } from "@/lib/validate";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { normaliseReference, isValidReference, publicStatus } from "@/lib/applicant";
import { NextResponse } from "next/server";

// F-4: applicant status lookup by reference number + email. POST only (so
// credentials never sit in URLs/logs), rate-limited, and the response is
// deliberately minimal: stage, track, cohort and dates — no personal
// details, reviewer information or notes.
export async function POST(req: Request) {
  const ip = clientIp(req);
  let reference = "", email = "";
  try {
    const b = await req.json();
    reference = normaliseReference(b?.reference);
    email = String(b?.email || "").trim().toLowerCase();
  } catch { /* handled below */ }
  if (hitRateLimit(`status:ip:${ip}`, 10, 15 * 60 * 1000)
      || hitRateLimit(`status:ref:${reference}|${email}`, 5, 15 * 60 * 1000))
    return NextResponse.json({ error: "Too many lookups. Please try again in 15 minutes." },
      { status: 429, headers: { "retry-after": "900" } });
  if (!isValidReference(reference) || !isEmail(email))
    return NextResponse.json({ error: "Enter your reference number (for example IRS-2026-AB3K9XYZ) and the email address you applied with." }, { status: 400 });
  const intern = await db.intern.findFirst({
    where: { reference, email },
    select: { reference: true, status: true, track: true, createdAt: true, updatedAt: true,
      cohort: { select: { name: true } }, application: { select: { submittedAt: true } } },
  }).catch(() => null);
  if (!intern)
    return NextResponse.json({ error: "No application matches that reference number and email address." }, { status: 404 });
  return NextResponse.json({
    reference: intern.reference,
    stage: intern.status,
    status: publicStatus(intern.status),
    track: intern.track,
    cohort: intern.cohort.name,
    submittedAt: (intern.application?.submittedAt || intern.createdAt).toISOString(),
    updatedAt: intern.updatedAt.toISOString(),
  });
}
