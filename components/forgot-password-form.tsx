"use client";

import Link from "next/link";
import { useState } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Password recovery is not available.");
      setMessage("If an account exists for that email, recovery instructions will be sent.");
    } catch (err) { setError(err instanceof Error ? err.message : "Password recovery is not available."); }
    finally { setBusy(false); }
  }
  return <div className="auth-card">
    <Link href="/" className="brand" style={{ marginBottom: 22 }}><span className="brand-mark">s</span> softkart</Link>
    <h1>Let’s get you back in.</h1><p>Password recovery is available after an email delivery provider is configured.</p>
    <form className="auth-form" onSubmit={submit}><div className="field"><label htmlFor="reset-email">Email address</label><input id="reset-email" required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      {error && <div className="form-error" role="alert">{error}</div>}{message && <div className="form-success" role="status">{message}</div>}
      <button className="button button-primary" disabled={busy}>{busy ? "Checking..." : "Request recovery link"}</button>
    </form><div className="auth-foot"><Link href="/login">Back to sign in</Link></div>
  </div>;
}
