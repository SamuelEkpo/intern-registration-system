import { TRACKS } from "./workflow";

export class ValidationError extends Error {
  status = 400;
}

export const isEmail = (v: unknown): v is string =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.length <= 254;

export function requiredString(v: unknown, field: string, max = 500): string {
  if (typeof v !== "string" || !v.trim()) throw new ValidationError(`${field} is required`);
  const s = v.trim();
  if (s.length > max) throw new ValidationError(`${field} is too long`);
  return s;
}

export function optionalString(v: unknown, field: string, max = 2000): string | null {
  if (v === undefined || v === null || v === "") return null;
  return requiredString(v, field, max);
}

export function httpUrl(v: unknown, field: string): string | null {
  const s = optionalString(v, field, 2048);
  if (!s) return null;
  let u: URL;
  try { u = new URL(s); } catch { throw new ValidationError(`${field} must be a valid URL`); }
  if (u.protocol !== "http:" && u.protocol !== "https:")
    throw new ValidationError(`${field} must start with http:// or https://`);
  return u.toString();
}

export function intInRange(v: unknown, field: string, min: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isInteger(n) || n < min || n > max)
    throw new ValidationError(`${field} must be a whole number between ${min} and ${max}`);
  return n;
}

export function enumValue<T extends readonly string[]>(v: unknown, field: string, allowed: T): T[number] {
  if (typeof v !== "string" || !(allowed as readonly string[]).includes(v))
    throw new ValidationError(`${field} must be one of: ${allowed.join(", ")}`);
  return v as T[number];
}

export function validDate(v: unknown, field: string): Date {
  const d = new Date(String(v ?? ""));
  if (Number.isNaN(d.getTime())) throw new ValidationError(`${field} must be a valid date`);
  return d;
}

export interface ApplicationInput {
  name: string; email: string; phone: string; university: string; course: string;
  graduationYear: number; portfolioUrl: string | null; track: string;
  durationMonths: number; cohortId: string | null;
}

export function validateApplication(get: (k: string) => string): ApplicationInput {
  const name = requiredString(get("name"), "Name", 120);
  const emailRaw = requiredString(get("email"), "Email", 254).toLowerCase();
  if (!isEmail(emailRaw)) throw new ValidationError("Email must be a valid email address");
  const phone = requiredString(get("phone"), "Phone", 32);
  if (!/^[+()\-.\s\d]{7,32}$/.test(phone)) throw new ValidationError("Phone must be a valid phone number");
  const year = new Date().getFullYear();
  return {
    name,
    email: emailRaw,
    phone,
    university: requiredString(get("university"), "University", 200),
    course: requiredString(get("course"), "Course", 200),
    graduationYear: intInRange(get("graduationYear"), "Graduation year", year - 20, year + 10),
    portfolioUrl: httpUrl(get("portfolioUrl"), "Portfolio URL"),
    track: enumValue(get("track"), "Track", TRACKS),
    durationMonths: intInRange(get("durationMonths") || 3, "Duration (months)", 1, 12),
    cohortId: optionalString(get("cohortId"), "Cohort", 64),
  };
}

export function validateCohort(b: any) {
  const name = requiredString(b?.name, "Cohort name", 160);
  const intakeStart = validDate(b?.intakeStart, "Intake start");
  const intakeEnd = validDate(b?.intakeEnd, "Intake end");
  if (intakeEnd <= intakeStart) throw new ValidationError("Intake end must be after intake start");
  const tracks = Array.isArray(b?.tracks) ? b.tracks : [];
  for (const t of tracks) enumValue(t, "Track", TRACKS);
  return { name, intakeStart, intakeEnd, tracks };
}

export const ROLES = ["HR_ADMIN", "MENTOR", "INTERN", "IT"] as const;

export function validateNewUser(b: any) {
  const email = requiredString(b?.email, "Email", 254).toLowerCase();
  if (!isEmail(email)) throw new ValidationError("Email must be a valid email address");
  const password = requiredString(b?.password, "Password", 200);
  if (password.length < 10) throw new ValidationError("Password must be at least 10 characters");
  return {
    name: requiredString(b?.name, "Name", 120),
    email,
    role: enumValue(b?.role, "Role", ROLES),
    password,
  };
}

// F-2: explicit consent, enforced server-side. Both boxes must be ticked;
// the apply route records the timestamps on the Intern record.
export function validateConsent(get: (k: string) => string): { privacy: true; terms: true } {
  const ticked = (k: string) => ["on", "true", "yes", "1"].includes(get(k).trim().toLowerCase());
  if (!ticked("privacyConsent"))
    throw new ValidationError("Please tick the box confirming you have read the Privacy Notice");
  if (!ticked("termsConsent"))
    throw new ValidationError("Please tick the box accepting the Terms of Use");
  return { privacy: true, terms: true };
}
