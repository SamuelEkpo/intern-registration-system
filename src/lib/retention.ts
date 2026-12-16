// Privacy commitment: unsuccessful applications deleted/anonymised within
// 12 months. Pure helpers so the policy is unit-tested; the reminders
// endpoint (daily, CRON_SECRET) executes it.
export const RETENTION_MONTHS = 12;
export function retentionCutoff(now = new Date()): Date {
  const d = new Date(now); d.setMonth(d.getMonth() - RETENTION_MONTHS); return d;
}
export function isRetentionExpired(status: string, decidedOrCreated: Date, now = new Date()): boolean {
  return status === "REJECTED" && decidedOrCreated < retentionCutoff(now);
}
export const anonymisedEmail = (id: string) => `deleted-${id}@retention.invalid`;
