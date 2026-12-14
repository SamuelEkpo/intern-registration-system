import { randomBytes } from "crypto";
import { hashActivationToken } from "./activation";

// F-3: password-reset tokens reuse the activation pattern — random raw
// token in the email link, only its SHA-256 hash stored, single-use.
// Shorter lifetime than activation: 60 minutes.
export const RESET_TTL_MS = 60 * 60 * 1000;

export function newResetToken(now = new Date()) {
  // Same construction as activation tokens, shorter expiry.
  const raw = randomBytes(32).toString("base64url");
  return { raw, hash: hashResetToken(raw), expiresAt: new Date(now.getTime() + RESET_TTL_MS) };
}

export function hashResetToken(raw: string): string {
  return hashActivationToken(raw);
}

export function resetTokenUsable(
  token: { usedAt: Date | null; expiresAt: Date } | null | undefined,
  now = new Date(),
): boolean {
  return !!token && !token.usedAt && token.expiresAt.getTime() > now.getTime();
}
