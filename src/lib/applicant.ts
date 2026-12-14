import { randomBytes } from "crypto";

// F-4: applicant-facing reference numbers, e.g. IRS-2026-AB3K9XYZ.
// Alphabet excludes look-alike characters (0/O, 1/I/L) for phone/email use.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newReference(now = new Date()): string {
  const bytes = randomBytes(8);
  let code = "";
  for (const b of bytes) code += ALPHABET[b % ALPHABET.length];
  return `IRS-${now.getFullYear()}-${code}`;
}

export function normaliseReference(v: unknown): string {
  return typeof v === "string" ? v.trim().toUpperCase().replace(/\s+/g, "") : "";
}

export function isValidReference(v: string): boolean {
  return /^IRS-\d{4}-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/.test(v);
}

// Minimal, applicant-safe stage wording for the public status lookup.
// Deliberately exposes no reviewer names, decisions detail or notes.
export const PUBLIC_STATUS: Record<string, string> = {
  APPLIED: "Application received — under review",
  APPROVED: "Approved — onboarding in progress",
  ONBOARDED: "Onboarded — awaiting start",
  ACTIVE: "Internship active",
  COMPLETED: "Internship completed",
  TERMINATED: "Internship ended",
  REJECTED: "Application closed — not taken forward this time",
};

export function publicStatus(status: string): string {
  return PUBLIC_STATUS[status] || "Application received — under review";
}
