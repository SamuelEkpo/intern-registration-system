import { db } from "@/lib/db"; import { requireRole, hashPassword } from "@/lib/auth";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { issueActivation } from "@/lib/activation";
import { staffActivationEmail } from "@/lib/staff-activation";
import { deliverNotification } from "@/lib/notify";
import { validateNewUser, ValidationError } from "@/lib/validate";
import { randomBytes } from "crypto"; import { NextResponse } from "next/server";

// Staff accounts (Mentor/IT/HR) are created without a password: the user
// sets their own through a single-use 72-hour activation link, exactly like
// approved interns. The link is returned once to the HR admin so it can be
// forwarded manually while email delivery is outbox-only.
export async function GET() { try { await requireRole("HR_ADMIN");
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true,
      activationTokens: { where: { usedAt: null }, orderBy: { createdAt: "desc" }, take: 1,
        select: { expiresAt: true } } },
    orderBy: { createdAt: "asc" } });
  const now = Date.now();
  return NextResponse.json(users.map(({ activationTokens, ...u }) => ({
    ...u, activationPending: !!activationTokens[0] && activationTokens[0].expiresAt.getTime() > now })));
  } catch { return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 403 }); } }

export async function POST(req: Request) {
  try { const u = await requireRole("HR_ADMIN");
    const data = validateNewUser(await req.json());
    const mail = staffActivationEmail(data.name, data.role);
    const result = await db.$transaction(async (tx) => {
      // Unusable random password; the staff member sets their own via the link.
      const user = await tx.user.create({ data: { name: data.name, email: data.email, role: data.role,
        passwordHash: await hashPassword(randomBytes(32).toString("hex")) } });
      const act = await issueActivation(tx, { userId: user.id, email: user.email, ...mail });
      await audit(u.id, "USER_CREATED", "User", user.id, user.role,
        auditMetaFromRequest(req, { role: user.role, activation: "link-72h" }), tx);
      return { id: user.id, activationUrl: act.url, expiresAt: act.expiresAt, notificationId: act.notificationId };
    });
    await deliverNotification(result.notificationId);
    return NextResponse.json({ id: result.id, activationUrl: result.activationUrl, expiresAt: result.expiresAt });
  } catch (e: any) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    if (e.code === "P2002") return NextResponse.json({ error: "A user with this email already exists" }, { status: 400 });
    return NextResponse.json({ error: e.message === "UNAUTHORIZED" ? "UNAUTHORIZED" : "Could not create user" }, { status: e.message === "UNAUTHORIZED" ? 403 : 400 }); }
}
