import { describe, it, expect, beforeAll } from "vitest";
import { createHmac } from "crypto";
import { NextRequest } from "next/server";
import { SECURITY_HEADERS, isProtectedPage, isProtectedApi, verifySessionToken } from "../src/lib/session-gate";
import { validateConsent } from "../src/lib/validate";
import { newResetToken, hashResetToken, resetTokenUsable, RESET_TTL_MS } from "../src/lib/password-reset";
import { newReference, normaliseReference, isValidReference, publicStatus } from "../src/lib/applicant";
import { hitRateLimit } from "../src/lib/rate-limit";
import { isAllowedCvMime } from "../src/lib/upload";

const SECRET = "test-secret-at-least-32-characters-long";
function sessionToken(expOffsetSec = 3600, secret = SECRET) {
  const b64 = (o: any) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = b64({ alg: "HS256" }) + "." + b64({ sub: "u1", email: "a@b.com", role: "HR_ADMIN",
    exp: Math.floor(Date.now() / 1000) + expOffsetSec });
  return body + "." + createHmac("sha256", secret).update(body).digest("base64url");
}

describe("F-1 server-side auth gate", () => {
  beforeAll(() => { process.env.AUTH_SECRET = SECRET; });
  it("classifies protected pages and APIs, leaves public routes open", () => {
    expect(isProtectedPage("/dashboard")).toBe(true);
    expect(isProtectedPage("/dashboard/interns/abc")).toBe(true);
    for (const p of ["/", "/apply", "/login", "/privacy", "/terms", "/status", "/forgot-password"])
      expect(isProtectedPage(p)).toBe(false);
    expect(isProtectedApi("/api/interns", "GET")).toBe(true);
    expect(isProtectedApi("/api/interns/x/cv", "GET")).toBe(true);
    expect(isProtectedApi("/api/users", "POST")).toBe(true);
    expect(isProtectedApi("/api/audit", "GET")).toBe(true);
    expect(isProtectedApi("/api/cohorts", "POST")).toBe(true);
    expect(isProtectedApi("/api/cohorts", "GET")).toBe(false);
    expect(isProtectedApi("/api/apply", "POST")).toBe(false);
    expect(isProtectedApi("/api/status", "POST")).toBe(false);
    expect(isProtectedApi("/api/auth/forgot-password", "POST")).toBe(false);
  });
  it("verifies genuine sessions and rejects forged/expired ones", async () => {
    expect(await verifySessionToken(sessionToken(), SECRET)).toBe(true);
    expect(await verifySessionToken(sessionToken(3600, "wrong-secret-wrong-secret-wrong"), SECRET)).toBe(false);
    expect(await verifySessionToken(sessionToken(-60), SECRET)).toBe(false);
    expect(await verifySessionToken("not-a-token", SECRET)).toBe(false);
    expect(await verifySessionToken(undefined, SECRET)).toBe(false);
    expect(await verifySessionToken(sessionToken(), undefined)).toBe(false);
  });
  it("middleware redirects anonymous /dashboard to /login before HTML, 401s internal APIs", async () => {
    const { middleware } = await import("../src/middleware");
    const page = await middleware(new NextRequest("https://example.com/dashboard/interns"));
    expect([302, 307]).toContain(page.status);
    expect(page.headers.get("location")).toContain("/login");
    const api = await middleware(new NextRequest("https://example.com/api/interns"));
    expect(api.status).toBe(401);
    const authed = await middleware(new NextRequest("https://example.com/dashboard",
      { headers: { cookie: `session=${sessionToken()}` } }));
    expect(authed.status).toBe(200);
    const forged = await middleware(new NextRequest("https://example.com/dashboard",
      { headers: { cookie: `session=${sessionToken(3600, "forged-secret-forged-secret-forged")}` } }));
    expect([302, 307]).toContain(forged.status);
    const pub = await middleware(new NextRequest("https://example.com/privacy"));
    expect(pub.status).toBe(200);
  });
});

describe("F-5 security headers", () => {
  it("sets HSTS, CSP, nosniff, frame denial and referrer policy", async () => {
    expect(SECURITY_HEADERS["Strict-Transport-Security"]).toContain("max-age=");
    expect(SECURITY_HEADERS["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(SECURITY_HEADERS["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
    expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("DENY");
    expect(SECURITY_HEADERS["Referrer-Policy"]).toBeTruthy();
    const { middleware } = await import("../src/middleware");
    const res = await middleware(new NextRequest("https://example.com/"));
    for (const k of Object.keys(SECURITY_HEADERS)) expect(res.headers.get(k)).toBeTruthy();
    const redirect = await middleware(new NextRequest("https://example.com/dashboard"));
    expect(redirect.headers.get("x-content-type-options")).toBe("nosniff");
  });
  it("CV MIME allow-list complements the signature check", () => {
    expect(isAllowedCvMime("application/pdf")).toBe(true);
    expect(isAllowedCvMime("")).toBe(true);
    expect(isAllowedCvMime("application/octet-stream")).toBe(true);
    expect(isAllowedCvMime("image/png")).toBe(false);
    expect(isAllowedCvMime("application/x-msdownload")).toBe(false);
  });
  it("generic rate limiter trips at the limit and is per-key", () => {
    const now = Date.now();
    expect(hitRateLimit("test:a", 2, 60000, now)).toBe(false);
    expect(hitRateLimit("test:a", 2, 60000, now)).toBe(false);
    expect(hitRateLimit("test:a", 2, 60000, now)).toBe(true);
    expect(hitRateLimit("test:b", 2, 60000, now)).toBe(false);
    expect(hitRateLimit("test:a", 2, 60000, now + 61000)).toBe(false);
  });
});

describe("F-2 consent enforcement", () => {
  const get = (over: Record<string, string> = {}) => (k: string) =>
    ({ privacyConsent: "on", termsConsent: "on", ...over })[k] || "";
  it("accepts both boxes ticked", () => expect(validateConsent(get())).toEqual({ privacy: true, terms: true }));
  it("rejects either box unticked", () => {
    expect(() => validateConsent(get({ privacyConsent: "" }))).toThrow(/Privacy Notice/);
    expect(() => validateConsent(get({ termsConsent: "" }))).toThrow(/Terms of Use/);
    expect(() => validateConsent(() => "")).toThrow();
  });
});

describe("F-3 password-reset tokens", () => {
  it("hash differs from raw, deterministic, 60-minute expiry", () => {
    const t = newResetToken(new Date("2026-12-14T00:00:00Z"));
    expect(t.hash).not.toBe(t.raw);
    expect(hashResetToken(t.raw)).toBe(t.hash);
    expect(t.expiresAt.getTime() - Date.parse("2026-12-14T00:00:00Z")).toBe(RESET_TTL_MS);
    expect(RESET_TTL_MS).toBe(60 * 60 * 1000);
  });
  it("single-use and expiring", () => {
    const t = newResetToken(new Date("2026-12-14T00:00:00Z"));
    expect(resetTokenUsable({ usedAt: null, expiresAt: t.expiresAt }, new Date("2026-12-14T00:30:00Z"))).toBe(true);
    expect(resetTokenUsable({ usedAt: new Date(), expiresAt: t.expiresAt })).toBe(false);
    expect(resetTokenUsable({ usedAt: null, expiresAt: t.expiresAt }, new Date("2026-12-14T01:01:00Z"))).toBe(false);
    expect(resetTokenUsable(null)).toBe(false);
  });
});

describe("F-4 applicant reference + status", () => {
  it("generates well-formed, distinct references", () => {
    const a = newReference(new Date("2026-12-14T00:00:00Z"));
    expect(a).toMatch(/^IRS-2026-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
    expect(isValidReference(a)).toBe(true);
    expect(newReference()).not.toBe(newReference());
  });
  it("normalises typed references and rejects malformed ones", () => {
    expect(normaliseReference("  irs-2026-ab3k9xyz ")).toBe("IRS-2026-AB3K9XYZ");
    expect(isValidReference(normaliseReference("irs-2026-ab3k9xyz"))).toBe(true);
    expect(isValidReference("IRS-2026-AB3K9XY")).toBe(false);
    expect(isValidReference("IRS-2026-AB3K9XY0")).toBe(false); // 0 not in alphabet
    expect(isValidReference("")).toBe(false);
    expect(isValidReference("../../etc")).toBe(false);
  });
  it("public stage wording is minimal for every status", () => {
    for (const s of ["APPLIED", "APPROVED", "ONBOARDED", "ACTIVE", "COMPLETED", "TERMINATED", "REJECTED"])
      expect(publicStatus(s).length).toBeGreaterThan(5);
    expect(publicStatus("APPLIED")).toContain("under review");
  });
});
