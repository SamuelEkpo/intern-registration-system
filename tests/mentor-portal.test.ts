import { describe, it, expect } from "vitest";
import {
  attendanceSummary, avgPerformancePct, pipelineCounts, upcomingTasks, monthlyCumulative,
  canSubmitTask, canRecordAttendance, canAssignWork, canEvaluate,
  canRecommendRetention, canIssueCertificate, CERTIFICATE_AUDIT_ACTION,
} from "../src/lib/mentor";

// Covers the actions added with the dashboard/mentor build:
// submitTask, assignWeeklyTask, assignProject, reviewSubmission scoring,
// recordAttendance, recommendRetention, issueCertificate (+ audit), resources KPIs.
describe("attendance counts (mentor + intern types)", () => {
  it("counts mentor-recorded present/absent/late/leave", () => {
    const s = attendanceSummary([
      { type: "present" }, { type: "present" }, { type: "absent" },
      { type: "late" }, { type: "leave" },
    ]);
    expect(s).toEqual({ present: 2, absent: 1, late: 1, leave: 1, total: 5 });
  });
  it("merges intern self check-in into present and leave into leave", () => {
    const s = attendanceSummary([{ type: "check-in" }, { type: "present" }, { type: "leave" }]);
    expect(s.present).toBe(2); expect(s.leave).toBe(1); expect(s.total).toBe(3);
  });
  it("empty attendance is all zeros", () => {
    expect(attendanceSummary([]).total).toBe(0);
    expect(attendanceSummary().total).toBe(0);
  });
});

describe("average performance", () => {
  it("averages evaluation and review scores as a percentage", () => {
    expect(avgPerformancePct([{ score: 8 }, { score: 10 }, { score: 9 }])).toBe(90);
  });
  it("ignores unscored submissions and returns null with no scores", () => {
    expect(avgPerformancePct([{ score: null }, {}])).toBeNull();
    expect(avgPerformancePct([])).toBeNull();
  });
});

describe("pipeline counts", () => {
  it("buckets statuses for the donut", () => {
    const p = pipelineCounts([
      { status: "ACTIVE" }, { status: "ACTIVE" }, { status: "COMPLETED" },
      { status: "APPLIED" }, { status: "ONBOARDED" }, { status: "REJECTED" },
    ]);
    expect(p).toEqual({ total: 6, active: 2, completed: 1, onHold: 1, exited: 1, applied: 1 });
  });
});

describe("upcoming tasks", () => {
  it("sorts open dated tasks soonest first and drops completed/undated", () => {
    const out = upcomingTasks([
      { title: "later", dueDate: "2027-01-10", status: "ASSIGNED" },
      { title: "soon", dueDate: "2026-12-20", status: "ASSIGNED" },
      { title: "done", dueDate: "2026-12-18", status: "COMPLETED" },
      { title: "undated", dueDate: null, status: "ASSIGNED" },
    ] as any[]);
    expect(out.map((t: any) => t.title)).toEqual(["soon", "later"]);
  });
});

describe("monthly cumulative", () => {
  it("counts real records cumulatively by month", () => {
    const now = new Date("2026-12-16T12:00:00Z");
    const out = monthlyCumulative([
      { createdAt: "2026-09-05" }, { createdAt: "2026-11-02" }, { createdAt: "2026-12-15" },
    ], 4, now);
    expect(out.map(m => m.value)).toEqual([1, 1, 2, 3]);
    expect(out.map(m => m.label)).toEqual(["Sep", "Oct", "Nov", "Dec"]);
  });
});

describe("status guards for new actions", () => {
  it("task submission and attendance need onboarded/active", () => {
    expect(canSubmitTask("ACTIVE")).toBe(true);
    expect(canSubmitTask("APPLIED")).toBe(false);
    expect(canSubmitTask("REJECTED")).toBe(false);
    expect(canRecordAttendance("ONBOARDED")).toBe(true);
    expect(canRecordAttendance("COMPLETED")).toBe(false);
  });
  it("assigning work allows approved onwards, not applied/terminal", () => {
    expect(canAssignWork("APPROVED")).toBe(true);
    expect(canAssignWork("APPLIED")).toBe(false);
    expect(canAssignWork("TERMINATED")).toBe(false);
  });
  it("evaluations and retention need a live or completed internship", () => {
    expect(canEvaluate("ACTIVE")).toBe(true);
    expect(canEvaluate("COMPLETED")).toBe(true);
    expect(canEvaluate("APPLIED")).toBe(false);
    expect(canRecommendRetention("ACTIVE")).toBe(true);
    expect(canRecommendRetention("ONBOARDED")).toBe(false);
  });
  it("certificates only on completion, with an audit action", () => {
    expect(canIssueCertificate("COMPLETED")).toBe(true);
    expect(canIssueCertificate("ACTIVE")).toBe(false);
    expect(CERTIFICATE_AUDIT_ACTION).toBe("CERTIFICATE_ISSUED");
  });
});
