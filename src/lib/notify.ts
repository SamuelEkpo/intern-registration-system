import { db } from "./db";
// Notification outbox: recorded first; Brevo delivery failures are recorded
// (status/attempts/lastError/nextRetryAt) and retried with backoff by
// retryPendingNotifications() from the reminders job. Never silently swallowed.
export const NOTIFY_MAX_ATTEMPTS = 5;
export async function createNotification(toEmail: string, subject: string, body: string, client: any = db) {
  return client.notification.create({ data: { toEmail, subject, body } });
}
export async function deliverNotification(id: string): Promise<string> {
  const n = await db.notification.findUnique({ where: { id } });
  if (!n || n.status === "SENT") return n?.status ?? "MISSING";
  if (!process.env.BREVO_API_KEY || !process.env.NOTIFY_FROM) return n.status; // outbox-only, stays QUEUED
  const attempts = n.attempts + 1;
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ sender: { email: process.env.NOTIFY_FROM }, to: [{ email: n.toEmail }], subject: n.subject, textContent: n.body }) });
    if (!r.ok) throw new Error(`Brevo HTTP ${r.status}`);
    await db.notification.update({ where: { id }, data: { status: "SENT", sentAt: new Date(), attempts, lastError: null, nextRetryAt: null } });
    return "SENT";
  } catch (e: any) {
    const failed = attempts >= NOTIFY_MAX_ATTEMPTS;
    await db.notification.update({ where: { id }, data: { status: failed ? "FAILED" : "RETRY", attempts,
      lastError: String(e?.message || e).slice(0, 500),
      nextRetryAt: failed ? null : new Date(Date.now() + Math.min(60, 2 ** attempts) * 60 * 1000) } });
    console.error(`Notification ${id} delivery failed (attempt ${attempts}):`, e?.message || e);
    return failed ? "FAILED" : "RETRY";
  }
}
export async function notify(toEmail: string, subject: string, body: string) {
  const n = await createNotification(toEmail, subject, body);
  await deliverNotification(n.id);
  return n;
}
export async function retryPendingNotifications(limit = 50): Promise<number> {
  const due = await db.notification.findMany({ where: { status: { in: ["QUEUED", "RETRY"] },
    OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: new Date() } }] }, orderBy: { createdAt: "asc" }, take: limit });
  let sent = 0;
  for (const n of due) if ((await deliverNotification(n.id)) === "SENT") sent++;
  return sent;
}
