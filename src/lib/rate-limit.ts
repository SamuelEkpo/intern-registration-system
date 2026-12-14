// Login throttling: pure decision logic (unit-tested) + a small in-memory
// first layer. The login route also counts DB-backed LoginAttempt rows so
// limits survive restarts / multiple instances.
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_MAX_FAILURES = 5; // per email+IP
export const LOGIN_MAX_IP_FAILURES = 20; // per IP across accounts

export const LOGIN_MAX_EMAIL_FAILURES = 8; // per email across IPs (proxy IPs rotate)
export function isRateLimited(emailIpFailures: number, ipFailures: number, emailFailures = 0): boolean {
  return emailIpFailures >= LOGIN_MAX_FAILURES || ipFailures >= LOGIN_MAX_IP_FAILURES
    || emailFailures >= LOGIN_MAX_EMAIL_FAILURES;
}

const memory = new Map<string, number[]>();

export function memoryFailures(key: string, now = Date.now()): number {
  const arr = (memory.get(key) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  memory.set(key, arr);
  return arr.length;
}

export function recordMemoryFailure(key: string, now = Date.now()): void {
  const arr = (memory.get(key) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  arr.push(now);
  memory.set(key, arr);
}

export function clearMemoryFailures(key: string): void {
  memory.delete(key);
}

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim().slice(0, 64);
  return (req.headers.get("x-real-ip") || "unknown").slice(0, 64);
}

// Generic fixed-window limiter for public endpoints (apply, status,
// forgot/reset password). In-memory first layer, consistent with the
// login limiter above; limits are per key (IP and/or email).
const buckets = new Map<string, number[]>();
export function hitRateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const arr = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) { buckets.set(key, arr); return true; }
  arr.push(now); buckets.set(key, arr);
  if (buckets.size > 10000) { // bound memory under abuse
    for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] >= windowMs) buckets.delete(k);
  }
  return false;
}
