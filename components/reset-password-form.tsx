"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Password could not be reset.");
      router.push("/login?reset=success");
    } catch (err) { setError(err instanceof Error ? err.message : "Password could not be reset."); }
    finally { setBusy(false); }
  }
  return <div className="auth-card"><Link href="/" className="brand" style={{ marginBottom: 22 }}><span className="brand-mark">s</span> softkart</Link>
    <h1>Choose a new password.</h1><p>Reset links expire after one hour and can only be used once.</p>
    <form className="auth-form" onSubmit={submit}><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" minLength={8} maxLength={128} required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary" disabled={busy || token.length < 32}>{busy ? "Updating..." : "Update password"}</button>
    </form><div className="auth-foot"><Link href="/login">Back to sign in</Link></div>
  </div>;
}
