import { db } from "./db";
export interface AuditMeta { ipAddress?: string | null; userAgent?: string | null; metadata?: Record<string, unknown> | null; }
// Structured audit: actor/action/entity plus request context and sanitised
// metadata (never secrets). Accepts a transaction client.
export const audit = (actorId: string | null, action: string, entity: string, entityId: string, detail?: string, meta?: AuditMeta, client: any = db) =>
  client.auditLog.create({ data: { actorId, action, entity, entityId, detail: detail?.slice(0, 500),
    ipAddress: meta?.ipAddress?.slice(0, 64) ?? null, userAgent: meta?.userAgent?.slice(0, 300) ?? null,
    metadata: meta?.metadata ?? undefined } });
export function auditMetaFromRequest(req: Request, metadata?: Record<string, unknown>): AuditMeta {
  const xff = req.headers.get("x-forwarded-for");
  return { ipAddress: xff ? xff.split(",")[0].trim() : req.headers.get("x-real-ip"),
    userAgent: req.headers.get("user-agent"), metadata };
}
