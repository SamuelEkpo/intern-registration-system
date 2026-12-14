import { db } from "@/lib/db"; import { requireRole } from "@/lib/auth";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { validateCohort, ValidationError } from "@/lib/validate"; import { NextResponse } from "next/server";
export async function GET() { return NextResponse.json(await db.cohort.findMany({ orderBy: { intakeStart: "desc" } })); }
export async function POST(req: Request) {
  try { const u = await requireRole("HR_ADMIN");
    const data = validateCohort(await req.json());
    const c = await db.cohort.create({ data });
    await audit(u.id, "COHORT_CREATED", "Cohort", c.id, c.name, auditMetaFromRequest(req));
    return NextResponse.json(c);
  } catch (e: any) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 403 }); }
}
