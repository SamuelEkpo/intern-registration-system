import { describe, it, expect } from "vitest";
import { canMentorReview, canHrApprove } from "../src/lib/workflow";
import { validateApplication, validateCohort, validateNewUser } from "../src/lib/validate";
import { isRateLimited, LOGIN_MAX_FAILURES } from "../src/lib/rate-limit";
import { isPdfBytes, randomCvStorageName } from "../src/lib/upload";
import { newActivationToken, hashActivationToken, activationTokenUsable } from "../src/lib/activation";

describe("mentor authorization", () => {
  const intern = { mentorAssignment: { mentorId: "m1" } };
  it("assigned mentor may review", () => expect(canMentorReview({ id: "m1", role: "MENTOR" }, intern)).toBe(true));
  it("another mentor may not review", () => expect(canMentorReview({ id: "m2", role: "MENTOR" }, intern)).toBe(false));
  it("HR/intern/unassigned may not mentor-review", () => {
    expect(canMentorReview({ id: "m1", role: "HR_ADMIN" }, intern)).toBe(false);
    expect(canMentorReview({ id: "m1", role: "MENTOR" }, { mentorAssignment: null })).toBe(false);
  });
});
describe("HR approval sequencing", () => {
  it("requires mentor APPROVED", () => {
    expect(canHrApprove({ mentorDecision: "APPROVED" })).toBe(true);
    expect(canHrApprove({ mentorDecision: "PENDING" })).toBe(false);
    expect(canHrApprove({ mentorDecision: "REJECTED" })).toBe(false);
    expect(canHrApprove(null)).toBe(false);
  });
});
describe("login rate limiting", () => {
  it("locks at threshold", () => {
    expect(isRateLimited(LOGIN_MAX_FAILURES - 1, 0)).toBe(false);
    expect(isRateLimited(LOGIN_MAX_FAILURES, 0)).toBe(true);
    expect(isRateLimited(0, 20)).toBe(true);
    expect(isRateLimited(0, 0, 8)).toBe(true);
  });
});
describe("CV upload signature", () => {
  it("accepts real PDF magic, rejects renamed files", () => {
    expect(isPdfBytes(Buffer.from("%PDF-1.7\n..."))).toBe(true);
    expect(isPdfBytes(Buffer.from("MZ\x90\x00 executable"))).toBe(false);
    expect(isPdfBytes(Buffer.from("not a pdf at all"))).toBe(false);
  });
  it("storage names are random", () => expect(randomCvStorageName()).not.toBe(randomCvStorageName()));
});
describe("activation tokens", () => {
  it("hash differs from raw and is deterministic", () => {
    const t = newActivationToken();
    expect(t.hash).not.toBe(t.raw);
    expect(hashActivationToken(t.raw)).toBe(t.hash);
  });
  it("single-use and expiring", () => {
    const t = newActivationToken(new Date("2026-12-14T00:00:00Z"));
    expect(activationTokenUsable({ usedAt: null, expiresAt: t.expiresAt }, new Date("2026-12-15T00:00:00Z"))).toBe(true);
    expect(activationTokenUsable({ usedAt: new Date(), expiresAt: t.expiresAt })).toBe(false);
    expect(activationTokenUsable({ usedAt: null, expiresAt: t.expiresAt }, new Date("2026-12-20T00:00:00Z"))).toBe(false);
  });
});
describe("input validation", () => {
  const base: Record<string, string> = { name: "Ada Lovelace", email: "ADA@Example.com", phone: "+234 800 000 0000",
    university: "Uni", course: "CS", graduationYear: "2027", portfolioUrl: "https://github.com/ada",
    track: "backend", durationMonths: "3", cohortId: "c1" };
  const get = (over: Record<string, string> = {}) => (k: string) => ({ ...base, ...over })[k] || "";
  it("accepts a valid application and normalises email", () =>
    expect(validateApplication(get()).email).toBe("ada@example.com"));
  it("rejects bad email, track, year, duration, URL", () => {
    expect(() => validateApplication(get({ email: "nope" }))).toThrow();
    expect(() => validateApplication(get({ track: "hacking" }))).toThrow();
    expect(() => validateApplication(get({ graduationYear: "1800" }))).toThrow();
    expect(() => validateApplication(get({ durationMonths: "99" }))).toThrow();
    expect(() => validateApplication(get({ portfolioUrl: "javascript:alert(1)" }))).toThrow();
    expect(() => validateApplication(get({ name: "" }))).toThrow();
  });
  it("cohort dates must be ordered; staff user role validated, no password", () => {
    expect(() => validateCohort({ name: "C", intakeStart: "2027-02-01", intakeEnd: "2027-01-01", tracks: [] })).toThrow();
    expect(validateCohort({ name: "C", intakeStart: "2027-01-01", intakeEnd: "2027-02-01", tracks: ["backend"] }).name).toBe("C");
    expect(() => validateNewUser({ name: "X", email: "x@y.com", role: "SUPERUSER" })).toThrow();
    // Staff are created without a password — activation link instead.
    expect(validateNewUser({ name: "X", email: "X@Y.com", role: "MENTOR" }))
      .toEqual({ name: "X", email: "x@y.com", role: "MENTOR" });
  });
});
