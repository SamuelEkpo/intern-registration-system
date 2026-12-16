import { db } from "@/lib/db"; import { currentUser } from "@/lib/auth";
import { readCv } from "@/lib/storage"; import { audit, auditMetaFromRequest } from "@/lib/audit"; import { NextResponse } from "next/server";
// Private CV download: HR admin, the assigned mentor, or the intern themself.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const intern = await db.intern.findUnique({ where: { id }, include: { mentorAssignment: true } });
  if (!intern?.resumeUrl) return NextResponse.json({ error: "No CV on file" }, { status: 404 });
  const allowed = u.role === "HR_ADMIN" ||
    (u.role === "MENTOR" && intern.mentorAssignment?.mentorId === u.id) ||
    (u.role === "INTERN" && intern.email === u.email);
  if (!allowed) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 403 });
  const bytes = await readCv(intern.resumeUrl);
  if (bytes) await audit(u.id, "CV_DOWNLOADED", "Intern", id, u.role, auditMetaFromRequest(req)).catch(()=>{});
  if (!bytes) return NextResponse.json({ error: "CV file unavailable (storage may have been reset)" }, { status: 404 });
  return new NextResponse(new Uint8Array(bytes), { headers: {
    "content-type": "application/pdf",
    "content-disposition": `attachment; filename="cv-${intern.id}.pdf"`,
    "x-content-type-options": "nosniff", "cache-control": "private, no-store" } });
}
