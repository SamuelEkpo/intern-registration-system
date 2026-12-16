import { db } from "@/lib/db"; import { verifyPassword, createSession } from "@/lib/auth";
import { isEmail, requiredString, ValidationError } from "@/lib/validate";
import { clientIp, isRateLimited, memoryFailures, recordMemoryFailure, clearMemoryFailures, LOGIN_WINDOW_MS } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { decryptSecret, verifyTotp } from "@/lib/totp";
export async function POST(req: Request) {
  const ip = clientIp(req);
  let email = "", password = "", mfaCode = "";
  try { const b = await req.json();
    email = requiredString(b?.email, "Email", 254).toLowerCase(); mfaCode=String(b?.mfaCode||"");
    password = requiredString(b?.password, "Password", 200);
    if (!isEmail(email)) throw new ValidationError("Invalid email or password");
  } catch (e: any) { return NextResponse.json({ error: "Invalid email or password" }, { status: 401 }); }
  const since = new Date(Date.now() - LOGIN_WINDOW_MS);
  const [emailIpFails, ipFails, emailFails] = await Promise.all([
    db.loginAttempt.count({ where: { email, ipAddress: ip, success: false, createdAt: { gte: since } } }),
    db.loginAttempt.count({ where: { ipAddress: ip, success: false, createdAt: { gte: since } } }),
    db.loginAttempt.count({ where: { email, success: false, createdAt: { gte: since } } }),
  ]).catch(() => [0, 0, 0]);
  const memKey = `${email}|${ip}`;
  if (isRateLimited(Math.max(emailIpFails, memoryFailures(memKey)), ipFails,
      Math.max(emailFails, memoryFailures(email))))
    return NextResponse.json({ error: "Too many failed sign-in attempts. Try again in 15 minutes." },
      { status: 429, headers: { "retry-after": "900" } });
  const user = await db.user.findUnique({ where: { email } });
  const ok = !!user && (await verifyPassword(password, user.passwordHash));
  await db.loginAttempt.create({ data: { email, ipAddress: ip, success: ok } }).catch(() => {});
  if (!ok) { recordMemoryFailure(memKey); recordMemoryFailure(email);
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 }); }
  if(user!.mfaEnabledAt&&user!.mfaSecret&&!verifyTotp(decryptSecret(user!.mfaSecret),mfaCode))
    return NextResponse.json({error:"Enter the 6-digit code from your authenticator app.",mfaRequired:true},{status:401});
  clearMemoryFailures(memKey); clearMemoryFailures(email);
  await createSession(user!);
  return NextResponse.json({ role: user!.role, name: user!.name });
}
