import { describe, it, expect } from "vitest";
import {
  hrApprovalBlocker,
  canAssignMentor,
  mentorChangeResetsDecision,
} from "../src/lib/workflow";

// Reproduces Samuel's case: Etong APPLIED, no mentor assigned yet (Obi's
// staff account is still activation-pending, so he cannot review), and HR
// clicks "HR approve" first. The old gate failed with a bare
// "Mentor approval is required" and the UI offered no way through.
describe("HR approval sequencing (Etong case)", () => {
  const applied = { status: "APPLIED" as const, application: { mentorDecision: "PENDING" } };

  it("explains assign-mentor-first when no mentor is assigned", () => {
    const msg = hrApprovalBlocker({ ...applied, mentorAssignment: null });
    expect(msg).toMatch(/assign a mentor first/i);
  });

  it("explains pending mentor review when a mentor is assigned", () => {
    const msg = hrApprovalBlocker({ ...applied, mentorAssignment: { mentorId: "obi" } });
    expect(msg).toMatch(/has not approved/i);
    expect(msg).toMatch(/override/i);
  });

  it("no blocker once the assigned mentor approved", () => {
    expect(hrApprovalBlocker({
      status: "APPLIED",
      application: { mentorDecision: "APPROVED" },
      mentorAssignment: { mentorId: "obi" },
    })).toBeNull();
  });

  it("no blocker confusion for already-decided interns", () => {
    expect(hrApprovalBlocker({
      status: "APPROVED",
      application: { mentorDecision: "PENDING" },
      mentorAssignment: null,
    })).toMatch(/already/i);
  });
});

describe("mentor assignment guards", () => {
  it("allows assignment while applied/approved/onboarded/active", () => {
    for (const s of ["APPLIED", "APPROVED", "ONBOARDED", "ACTIVE"] as const)
      expect(canAssignMentor(s)).toBe(true);
  });
  it("blocks assignment for terminal records", () => {
    for (const s of ["REJECTED", "COMPLETED", "TERMINATED"] as const)
      expect(canAssignMentor(s)).toBe(false);
  });
  it("changing mentor during review resets the old mentor's decision", () => {
    expect(mentorChangeResetsDecision("APPLIED", "m1", "m2")).toBe(true);
    expect(mentorChangeResetsDecision("APPLIED", "m1", "m1")).toBe(false);
    expect(mentorChangeResetsDecision("APPLIED", null, "m1")).toBe(false);
    expect(mentorChangeResetsDecision("ACTIVE", "m1", "m2")).toBe(false);
  });
});
