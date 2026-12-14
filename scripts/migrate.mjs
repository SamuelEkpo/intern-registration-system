// Production DB migration entrypoint (replaces `prisma db push --accept-data-loss`).
// Fresh DB: `migrate deploy` applies 0_init + remediation.
// Existing DB created earlier via db push: deploy fails with P3005 ("schema
// is not empty"), so we baseline 0_init as already-applied (Prisma's
// documented baselining flow — no tables/data touched), then deploy applies
// only the additive remediation migration.
import { spawnSync } from "child_process";
function run(args) {
  const r = spawnSync("npx", ["prisma", ...args], { encoding: "utf8" });
  process.stdout.write(r.stdout || ""); process.stderr.write(r.stderr || "");
  return r;
}
let r = run(["migrate", "deploy"]);
if (r.status !== 0 && /P3005|not empty/i.test((r.stdout || "") + (r.stderr || ""))) {
  console.log("Existing schema detected — baselining 0_init as applied, then deploying.");
  const resolve = run(["migrate", "resolve", "--applied", "0_init"]);
  if (resolve.status !== 0) process.exit(resolve.status ?? 1);
  r = run(["migrate", "deploy"]);
}
process.exit(r.status ?? 1);
