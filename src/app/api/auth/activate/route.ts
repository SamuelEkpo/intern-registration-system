import { db } from "@/lib/db"; import { hashPassword } from "@/lib/auth";
import { hashActivationToken, activationTokenUsable } from "@/lib/activation";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { requiredString, ValidationError } from "@/lib/validate"; import { NextResponse } from "next/server";
// Single-use activation: token is hashed at rest, expires in 72h, and is
// consumed in the same transaction that sets the password.
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const token = requiredString(b?.token, "Activation token", 200);
    const password = requiredString(b?.password, "Password", 200);
    if (password.length < 10) throw new ValidationError("Password must be at least 10 characters");
    const record = await db.activationToken.findUnique({ where: { tokenHash: hashActivationToken(token) } });
    if (!activationTokenUsable(record))
      return NextResponse.json({ error: "This activation link is invalid, expired, or already used. Ask HR to resend it." }, { status: 400 });
    await db.$transaction(async (tx) => {
      const consumed = await tx.activationToken.updateMany({
        where: { id: record!.id, usedAt: null }, data: { usedAt: new Date() } });
      if (consumed.count !== 1) throw new ValidationError("This activation link has already been used.");
      await tx.user.update({ where: { id: record!.userId }, data: { passwordHash: await hashPassword(password) } });
      await audit(record!.userId, "ACCOUNT_ACTIVATED", "User", record!.userId, undefined, auditMetaFromRequest(req), tx);
    });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e instanceof ValidationError ? e.message : "Activation failed" }, { status: 400 });
  }
}
