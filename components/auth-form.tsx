"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode, destination, notice }: { mode: "login" | "register"; destination: string; notice?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(mode === "register" ? { name } : {}), email, password })
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "We could not sign you in.");
      router.push(destination); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  return <div className="auth-card">
    <Link href="/" className="brand" style={{ marginBottom: 22 }}><span className="brand-mark">s</span> softkart</Link>
    <h1>{mode === "login" ? "Welcome back." : "A good place to start."}</h1>
    <p>{mode === "login" ? "Sign in to find your purchases and downloads." : "Create an account to keep your good finds together."}</p>
    {notice && <div className="form-success" role="status" style={{ marginBottom: 15 }}>{notice}</div>}
    <form className="auth-form" onSubmit={submit}>
      {mode === "register" && <div className="field"><label htmlFor="auth-name">Your name</label><input id="auth-name" required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></div>}
      <div className="field"><label htmlFor="auth-email">Email address</label><input id="auth-email" required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      <div className="field"><label htmlFor="auth-password">Password</label><input id="auth-password" required type="password" minLength={8} maxLength={128} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      {mode === "login" && <div style={{ textAlign: "right", marginTop: -7 }}><Link href="/forgot-password" className="text-link">Forgot password?</Link></div>}
      {error && <div className="form-error" role="alert">{error}</div>}
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "One moment..." : mode === "login" ? "Sign in" : "Create account"}</button>
    </form>
    <div className="auth-foot">{mode === "login" ? <>New to SoftKart? <Link href="/register">Create an account</Link></> : <>Already have an account? <Link href="/login">Sign in</Link></>}</div>
  </div>;
}
