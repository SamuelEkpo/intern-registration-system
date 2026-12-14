// Edge-safe session verification + security headers, shared by middleware
// (F-1 server-side auth gate, F-5 headers) and next.config. No Node imports:
// middleware runs on the Edge runtime, so HMAC verification uses WebCrypto.
// The session cookie format matches src/lib/auth.ts: header.payload.sig
// where sig is base64url(HMAC-SHA256(header + "." + payload, AUTH_SECRET)).

export const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

/** Pages that must never render HTML for anonymous visitors. */
export function isProtectedPage(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

/** Internal APIs gated by session presence in middleware (role checks still
 *  run inside each handler). Public APIs (apply, cohorts GET, auth, status,
 *  reminders cron) are intentionally not listed. */
export function isProtectedApi(pathname: string, method: string): boolean {
  if (pathname === "/api/interns" || pathname.startsWith("/api/interns/")) return true;
  if (pathname === "/api/users" || pathname.startsWith("/api/users/")) return true;
  if (pathname === "/api/audit" || pathname.startsWith("/api/audit/")) return true;
  if (pathname === "/api/cohorts" && method !== "GET") return true;
  return false;
}

function b64urlToBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string | undefined,
  nowSec = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [head, body, sig] = parts;
  try {
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify(
      "HMAC", key, b64urlToBytes(sig) as BufferSource,
      new TextEncoder().encode(`${head}.${body}`));
    if (!ok) return false;
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(body)));
    return typeof payload?.sub === "string" && typeof payload?.exp === "number"
      && payload.exp > nowSec;
  } catch {
    return false;
  }
}
