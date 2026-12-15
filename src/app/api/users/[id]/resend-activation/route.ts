import { db } from "@/lib/db"; import { requireRole } from "@/lib/auth";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { issueActivation } from "@/lib/activation";
import { staffActivationEmail } from "@/lib/staff-activation";
import { deliverNotification } from "@/lib/notify";
import { NextResponse } from "next/server";

// HR resends a staff activation link: the previous unused link is
// invalidated and a fresh single-use 72-hour link is issued.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { const u = await requireRole("HR_ADMIN");
    const { id } = await params;
    const user = await db.user.findUnique({ where: { id } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (user.role === "INTERN")
      return NextResponse.json({ error: "Use the intern profile to resend an intern activation link" }, { status: 400 });
    const result = await db.$transaction(async (tx) => {
      const act = await issueActivation(tx, { userId: user.id, email: user.email,
        ...staffActivationEmail(user.name, user.role) });
      await audit(u.id, "ACTIVATION_RESENT", "User", user.id, user.role,
        auditMetaFromRequest(req, { role: user.role }), tx);
      return act;
    });
    await deliverNotification(result.notificationId);
    return NextResponse.json({ activationUrl: result.url, expiresAt: result.expiresAt });
  } catch (e: any) {
    return NextResponse.json({ error: e.message === "UNAUTHORIZED" ? "UNAUTHORIZED" : "Could not resend activation link" },
      { status: e.message === "UNAUTHORIZED" ? 403 : 400 }); }
}
