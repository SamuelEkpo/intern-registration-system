import { describe, it, expect } from "vitest";
import { agreementHash, AGREEMENT_VERSION } from "@/lib/workflow";
import { isRetentionExpired, retentionCutoff, anonymisedEmail } from "@/lib/retention";
describe("e-sign evidence", () => {
  it("hash is stable sha256 and versioned", () => {
    expect(agreementHash("NDA body")).toMatch(/^[a-f0-9]{64}$/);
    expect(agreementHash("NDA body")).toBe(agreementHash("NDA body"));
    expect(agreementHash("other")).not.toBe(agreementHash("NDA body"));
    expect(AGREEMENT_VERSION).toBe("v1");
  });
});
describe("retention", () => {
  const now = new Date("2026-12-16T00:00:00Z");
  it("only rejected older than 12 months expire", () => {
    expect(isRetentionExpired("REJECTED", new Date("2025-12-15"), now)).toBe(true);
    expect(isRetentionExpired("REJECTED", new Date("2026-06-01"), now)).toBe(false);
    expect(isRetentionExpired("ACTIVE", new Date("2020-01-01"), now)).toBe(false);
    expect(retentionCutoff(now).getFullYear()).toBe(2025);
    expect(anonymisedEmail("x")).toContain("@retention.invalid");
  });
});
