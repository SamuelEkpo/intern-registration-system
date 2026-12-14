import { db } from "@/lib/db"; import { hashPassword } from "@/lib/auth";
import { hashResetToken, resetTokenUsable } from "@/lib/password-reset";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { requiredString, ValidationError } from "@/lib/validate";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";

// F-3: consume a single-use, expiring, hashed reset token (same pattern as
// account activation) and set the new password in one transaction.
export async function POST(req: Request) {
  try {
    if (hitRateLimit(`reset:ip:${clientIp(req)}`, 10, 15 * 60 * 1000))
      return NextResponse.json({ error: "Too many requests. Please try again in 15 minutes." },
        { status: 429, headers: { "retry-after": "900" } });
    const b = await req.json();
    const token = requiredString(b?.token, "Reset token", 200);
    const password = requiredString(b?.password, "Password", 200);
    if (password.length < 10) throw new ValidationError("Password must be at least 10 characters");
    const record = await db.passwordResetToken.findUnique({ where: { tokenHash: hashResetToken(token) } });
    if (!resetTokenUsable(record))
      return NextResponse.json({ error: "This reset link is invalid, expired, or already used. Please request a new one." }, { status: 400 });
    await db.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: { id: record!.id, usedAt: null }, data: { usedAt: new Date() } });
      if (consumed.count !== 1) throw new ValidationError("This reset link has already been used.");
      // Any other outstanding reset links for the account stop working too.
      await tx.passwordResetToken.updateMany({
        where: { userId: record!.userId, usedAt: null }, data: { usedAt: new Date() } });
      await tx.user.update({ where: { id: record!.userId }, data: { passwordHash: await hashPassword(password) } });
      await audit(record!.userId, "PASSWORD_RESET", "User", record!.userId, undefined, auditMetaFromRequest(req), tx);
    });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e instanceof ValidationError ? e.message : "Password reset failed" }, { status: 400 });
  }
}
