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
