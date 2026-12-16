import { writeFile, mkdir, readFile, unlink } from "fs/promises";
import path from "path";
// CV storage. Default: private local dir (NOT web-served; only the authorised
// /api/interns/[id]/cv endpoint reads it). Render free disk is ephemeral, so
// for production set Bunny Storage env (BUNNY_STORAGE_ZONE, BUNNY_STORAGE_KEY,
// optional BUNNY_STORAGE_HOST e.g. storage.bunnycdn.com) for persistent
// private object storage. Retention: delete CVs when an application is
// rejected/completed per HR policy (see README).
const bunny = () => process.env.BUNNY_STORAGE_ZONE && process.env.BUNNY_STORAGE_KEY
  ? { zone: process.env.BUNNY_STORAGE_ZONE, key: process.env.BUNNY_STORAGE_KEY,
      host: process.env.BUNNY_STORAGE_HOST || "storage.bunnycdn.com" } : null;
export async function storeCv(name: string, bytes: Buffer): Promise<string> {
  const b = bunny();
  if (b) {
    const r = await fetch(`https://${b.host}/${b.zone}/cv/${name}`,
      { method: "PUT", headers: { AccessKey: b.key, "content-type": "application/pdf" }, body: new Uint8Array(bytes) });
    if (!r.ok) throw new Error(`CV storage failed (HTTP ${r.status})`);
    return `bunny:${name}`;
  }
  const dir = path.join(process.cwd(), "uploads", "private");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return `private:${name}`;
}
export async function readCv(resumeUrl: string): Promise<Buffer | null> {
  try {
    if (resumeUrl.startsWith("bunny:")) {
      const b = bunny(); if (!b) return null;
      const name = path.basename(resumeUrl.slice(6));
      const r = await fetch(`https://${b.host}/${b.zone}/cv/${name}`, { headers: { AccessKey: b.key } });
      return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
    }
    // private:<name> (new) or legacy /uploads/<name>
    const name = path.basename(resumeUrl.replace(/^private:/, ""));
    for (const dir of [path.join(process.cwd(), "uploads", "private"), path.join(process.cwd(), "uploads")]) {
      try { return await readFile(path.join(dir, name)); } catch { /* try next */ }
    }
    return null;
  } catch { return null; }
}

export async function deleteCv(resumeUrl: string): Promise<void> {
  try {
    if (resumeUrl.startsWith("bunny:")) { const b=bunny(); if(!b) return;
      await fetch(`https://${b.host}/${b.zone}/cv/${path.basename(resumeUrl.slice(6))}`,
        { method:"DELETE", headers:{ AccessKey:b.key } }); return; }
    const name = path.basename(resumeUrl.replace(/^private:/,""));
    for (const dir of [path.join(process.cwd(),"uploads","private"), path.join(process.cwd(),"uploads")])
      await unlink(path.join(dir,name)).catch(()=>{});
  } catch { /* best effort */ }
}
