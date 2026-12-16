import { db } from "@/lib/db"; import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
// Public health probe: no data, no secrets. 200 only if DB answers.
export async function GET() {
  try { await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", db: "ok", time: new Date().toISOString() }, { headers: { "cache-control": "no-store" } });
  } catch { return NextResponse.json({ status: "error", db: "unreachable" }, { status: 503, headers: { "cache-control": "no-store" } }); }
}
