import { db } from "@/lib/db";
import { audit, auditMetaFromRequest } from "@/lib/audit";
import { createNotification, deliverNotification } from "@/lib/notify";
import { isEmail } from "@/lib/validate";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { newResetToken } from "@/lib/password-reset";
import { NextResponse } from "next/server";

const appUrl = () => (process.env.APP_URL || "https://intern-registration-system.onrender.com").replace(/\/$/, "");
const GENERIC = { ok: true, message: "If an account exists for that email address, a password-reset link has been sent. The link works once and expires in 60 minutes." };

// F-3: request a password reset. Always the same response, whether or not
// the email has an account (no account enumeration). Rate-limited per
// IP and per email. The reset email goes through the notification outbox
// (Brevo delivery when configured, queued otherwise).
export async function POST(req: Request) {
  const ip = clientIp(req);
  let email = "";
  try { const b = await req.json(); email = String(b?.email || "").trim().toLowerCase(); } catch { /* generic below */ }
  const limited = hitRateLimit(`forgot:ip:${ip}`, 5, 15 * 60 * 1000)
    || (email ? hitRateLimit(`forgot:email:${email}`, 3, 15 * 60 * 1000) : false);
  if (limited)
    return NextResponse.json({ error: "Too many requests. Please try again in 15 minutes." },
      { status: 429, headers: { "retry-after": "900" } });
  if (isEmail(email)) {
    const user = await db.user.findUnique({ where: { email } }).catch(() => null);
    if (user) {
      const t = newResetToken();
      const notificationId = await db.$transaction(async (tx) => {
        // Invalidate any earlier unused reset links for this account.
        await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
        await tx.passwordResetToken.create({ data: { userId: user.id, tokenHash: t.hash, expiresAt: t.expiresAt } });
        const n = await createNotification(user.email, "Reset your password",
          `Hi ${user.name},\n\nWe received a request to reset the password for your Intern Registration System account.\n\nReset it here within 60 minutes (the link works once): ${appUrl()}/reset-password?token=${t.raw}\n\nIf you did not ask for this, you can ignore this email — your password will not change.`, tx);
        await audit(user.id, "PASSWORD_RESET_REQUESTED", "User", user.id, undefined, auditMetaFromRequest(req), tx);
        return n.id;
      });
      await deliverNotification(notificationId);
    }
  }
  return NextResponse.json(GENERIC);
}
