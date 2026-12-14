"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
function Form() {
  const token = useSearchParams().get("token") || "";
  const router = useRouter();
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (password !== confirm) { setErr("Passwords do not match"); return; }
    setBusy(true);
    const r = await fetch("/api/auth/reset-password", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, password }) });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(data.error || "Password reset failed"); return; }
    router.push("/login");
  }
  return (<div className="card" style={{ maxWidth: 440, margin: "40px auto" }}>
    <h1>Set a new password</h1>
    <p className="muted">Choose a new password for your account. This link works once.</p>
    {!token && <p className="err" role="alert">This page needs the reset link from your email. <a href="/forgot-password">Request a new link</a>.</p>}
    <form onSubmit={submit}>
      <label>New password<input type="password" required minLength={10} autoComplete="new-password"
        value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <label>Confirm new password<input type="password" required minLength={10} autoComplete="new-password"
        value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
      {err && <p className="err" role="alert">{err}</p>}
      <button disabled={busy || !token} style={{ width: "100%" }}>{busy ? "Saving…" : "Set new password"}</button>
    </form></div>);
}
export default function ResetForm() { return <Suspense><Form /></Suspense>; }
