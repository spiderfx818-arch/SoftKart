"use client";

import { useState } from "react";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [currentName, setName] = useState(name);
  const [currentEmail, setEmail] = useState(email);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: currentName, email: currentEmail }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Profile could not be updated.");
      setNotice("Your profile has been updated.");
    } catch (err) { setError(err instanceof Error ? err.message : "Profile could not be updated."); }
    finally { setBusy(false); }
  }
  return <form className="checkout-form" onSubmit={save} style={{ padding: 0 }}>
    <div className="field"><label htmlFor="profile-name">Name</label><input id="profile-name" minLength={2} maxLength={80} required value={currentName} onChange={(event) => setName(event.target.value)} /></div>
    <div className="field"><label htmlFor="profile-email">Email</label><input id="profile-email" type="email" maxLength={254} required value={currentEmail} onChange={(event) => setEmail(event.target.value)} /></div>
    {notice && <div className="form-success" role="status">{notice}</div>}{error && <div className="form-error" role="alert">{error}</div>}
    <button className="button button-outline button-small" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
  </form>;
}
