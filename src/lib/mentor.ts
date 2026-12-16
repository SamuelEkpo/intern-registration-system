// Pure mentor-portal logic (unit-tested; used by dashboard, mentor portal
// and the intern action route so counts/guards cannot drift apart).

export interface AttendanceLike { type: string }
export interface AttendanceSummary {
  present: number; absent: number; late: number; leave: number; total: number;
}
/** Mentor-recorded present/absent/late/leave AND intern self check-in/leave. */
export function attendanceSummary(rows: AttendanceLike[] = []): AttendanceSummary {
  const count = (...types: string[]) => rows.filter(r => types.includes(r.type)).length;
  const present = count("present", "check-in");
  const absent = count("absent");
  const late = count("late");
  const leave = count("leave");
  return { present, absent, late, leave, total: present + absent + late + leave };
}

export interface ScoredLike { score?: number | null }
/** Average of 1–10 evaluation/review scores as a percentage, or null if none. */
export function avgPerformancePct(rows: ScoredLike[] = []): number | null {
  const scores = rows.map(r => Number(r.score)).filter(s => Number.isFinite(s) && s > 0);
  if (!scores.length) return null;
  return Math.round(100 * (scores.reduce((a, s) => a + s, 0) / scores.length) / 10);
}

export interface PipelineCounts {
  total: number; active: number; completed: number; onHold: number; exited: number; applied: number;
}
export function pipelineCounts(interns: { status: string }[] = []): PipelineCounts {
  const by = (s: string) => interns.filter(i => i.status === s).length;
  return {
    total: interns.length,
    active: by("ACTIVE"),
    completed: by("COMPLETED"),
    // Approved/onboarded interns are in the pipeline but not yet active.
    onHold: by("APPROVED") + by("ONBOARDED"),
    exited: by("TERMINATED") + by("REJECTED"),
    applied: by("APPLIED"),
  };
}

export interface DatedTaskLike { dueDate?: string | Date | null; status?: string }
/** Open tasks with a due date, soonest first (overdue included, they need action). */
export function upcomingTasks<T extends DatedTaskLike>(tasks: T[] = [], limit = 5): T[] {
  return tasks
    .filter(t => t.dueDate && !["COMPLETED", "APPROVED"].includes(String(t.status || "")))
    .sort((a, b) => +new Date(a.dueDate!) - +new Date(b.dueDate!))
    .slice(0, limit);
}

/** Cumulative intern records by month for the last `months` months (real createdAt). */
export function monthlyCumulative(
  interns: { createdAt?: string | Date | null }[] = [], months = 4, now = new Date(),
): { label: string; value: number }[] {
  const out: { label: string; value: number }[] = [];
  for (let k = months - 1; k >= 0; k--) {
    const end = new Date(now.getFullYear(), now.getMonth() - k + 1, 1);
    const label = new Date(now.getFullYear(), now.getMonth() - k, 1)
      .toLocaleDateString("en-GB", { month: "short" }).slice(0, 3);
    const value = interns.filter(i => i.createdAt && +new Date(i.createdAt) < +end).length;
    out.push({ label, value });
  }
  return out;
}

// --- Status guards for the new actions (audit gap 4) ---
const LIVE = ["ONBOARDED", "ACTIVE"];
export const canSubmitTask = (status: string) => LIVE.includes(status);
export const canRecordAttendance = (status: string) => LIVE.includes(status);
export const canAssignWork = (status: string) => LIVE.includes(status) || status === "APPROVED";
export const canEvaluate = (status: string) => LIVE.includes(status) || status === "COMPLETED";
export const canRecommendRetention = (status: string) => status === "ACTIVE" || status === "COMPLETED";
export const canIssueCertificate = (status: string) => status === "COMPLETED";

/** Audit action written when HR issues a certificate (audit gap 3). */
export const CERTIFICATE_AUDIT_ACTION = "CERTIFICATE_ISSUED";
