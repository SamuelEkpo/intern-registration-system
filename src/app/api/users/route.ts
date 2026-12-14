import { db } from "@/lib/db"; import { requireRole, hashPassword } from "@/lib/auth";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { validateNewUser, ValidationError } from "@/lib/validate"; import { NextResponse } from "next/server";
export async function GET() { try { await requireRole("HR_ADMIN");
  return NextResponse.json(await db.user.findMany({ select: { id: true, name: true, email: true, role: true } }));
  } catch { return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 403 }); } }
export async function POST(req: Request) {
  try { const u = await requireRole("HR_ADMIN");
    const data = validateNewUser(await req.json());
    const user = await db.user.create({ data: { name: data.name, email: data.email, role: data.role, passwordHash: await hashPassword(data.password) } });
    await audit(u.id, "USER_CREATED", "User", user.id, user.role, auditMetaFromRequest(req, { role: user.role }));
    return NextResponse.json({ id: user.id });
  } catch (e: any) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    if (e.code === "P2002") return NextResponse.json({ error: "A user with this email already exists" }, { status: 400 });
    return NextResponse.json({ error: e.message === "UNAUTHORIZED" ? "UNAUTHORIZED" : "Could not create user" }, { status: e.message === "UNAUTHORIZED" ? 403 : 400 }); }
}
