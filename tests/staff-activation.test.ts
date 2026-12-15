import { describe, it, expect } from "vitest";
import { issueActivation, hashActivationToken, activationTokenUsable, ACTIVATION_TTL_MS } from "../src/lib/activation";
import { staffActivationEmail } from "../src/lib/staff-activation";
import { validateNewUser } from "../src/lib/validate";

function fakeTx() {
  const calls: any = { invalidated: null, token: null, notification: null };
  const tx = {
    activationToken: {
      updateMany: async (a: any) => { calls.invalidated = a; return { count: 1 }; },
      create: async (a: any) => { calls.token = a.data; return a.data; },
    },
    notification: { create: async (a: any) => { calls.notification = a.data; return { id: "n1", ...a.data }; } },
  };
  return { tx, calls };
}

describe("staff activation links", () => {
  it("validateNewUser needs no password and ignores any supplied one", () => {
    const d: any = validateNewUser({ name: "Mina Mentor", email: "mina@example.com", role: "IT", password: "should-not-be-used" });
    expect(d).toEqual({ name: "Mina Mentor", email: "mina@example.com", role: "IT" });
    expect(d.password).toBeUndefined();
  });

  it("issues a hashed, 72h, single-use token and queues the link by email", async () => {
    const { tx, calls } = fakeTx();
    const before = Date.now();
    const act = await issueActivation(tx, { userId: "u1", email: "mina@example.com",
      ...staffActivationEmail("Mina Mentor", "MENTOR") });
    // Previous unused links invalidated first.
    expect(calls.invalidated.where).toEqual({ userId: "u1", usedAt: null });
    // Only the hash is stored; the raw token appears solely in the link.
    const raw = new URL(act.url).searchParams.get("token")!;
    expect(raw.length).toBeGreaterThan(20);
    expect(calls.token.tokenHash).toBe(hashActivationToken(raw));
    expect(calls.token.tokenHash).not.toContain(raw);
    expect(act.url).toContain("/activate?token=");
    // 72-hour expiry.
    expect(act.expiresAt.getTime() - before).toBeGreaterThan(ACTIVATION_TTL_MS - 5000);
    expect(act.expiresAt.getTime() - before).toBeLessThanOrEqual(ACTIVATION_TTL_MS + 5000);
    // Notification carries the link, role and expiry wording, no password.
    expect(calls.notification.toEmail).toBe("mina@example.com");
    expect(calls.notification.body).toContain(act.url);
    expect(calls.notification.body).toContain("72 hours");
    expect(calls.notification.body.toLowerCase()).not.toContain("temporary password");
  });

  it("token usable only once and before expiry", () => {
    const exp = new Date(Date.now() + 1000);
    expect(activationTokenUsable({ usedAt: null, expiresAt: exp } as any)).toBe(true);
    expect(activationTokenUsable({ usedAt: new Date(), expiresAt: exp } as any)).toBe(false);
    expect(activationTokenUsable({ usedAt: null, expiresAt: new Date(Date.now() - 1) } as any)).toBe(false);
    expect(activationTokenUsable(null)).toBe(false);
  });
});
