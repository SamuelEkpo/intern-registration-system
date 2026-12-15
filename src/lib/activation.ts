import { createHash, randomBytes } from "crypto";

// Single-use, expiring account-activation tokens. Only the SHA-256 hash is
// stored; the raw token travels once in the notification link.
export const ACTIVATION_TTL_MS = 72 * 60 * 60 * 1000;

export function newActivationToken(now = new Date()) {
  const raw = randomBytes(32).toString("base64url");
  return { raw, hash: hashActivationToken(raw), expiresAt: new Date(now.getTime() + ACTIVATION_TTL_MS) };
}

export function hashActivationToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function activationTokenUsable(
  token: { usedAt: Date | null; expiresAt: Date } | null,
  now = new Date()
): boolean {
  return !!token && !token.usedAt && token.expiresAt.getTime() > now.getTime();
}

import { createNotification } from "./notify";
export const appUrl = () => (process.env.APP_URL || "https://intern-registration-system.onrender.com").replace(/\/$/, "");

// Issue a fresh activation link inside a transaction: any previous unused
// token for the user is invalidated, only the hash is stored, and the raw
// link goes into the notification outbox. Returns the link so an authorised
// HR admin can forward it manually while email delivery is outbox-only.
export async function issueActivation(tx: any, opts: {
  userId: string; email: string; subject: string; body: (url: string) => string;
}): Promise<{ url: string; expiresAt: Date; notificationId: string }> {
  const t = newActivationToken();
  await tx.activationToken.updateMany({ where: { userId: opts.userId, usedAt: null }, data: { usedAt: new Date() } });
  await tx.activationToken.create({ data: { userId: opts.userId, tokenHash: t.hash, expiresAt: t.expiresAt } });
  const url = `${appUrl()}/activate?token=${t.raw}`;
  const n = await createNotification(opts.email, opts.subject, opts.body(url), tx);
  return { url, expiresAt: t.expiresAt, notificationId: n.id };
}
