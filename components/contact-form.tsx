"use client";

import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Your message could not be sent.");
      setSent(true); setName(""); setEmail(""); setMessage("");
    } catch (err) { setError(err instanceof Error ? err.message : "Your message could not be sent."); }
    finally { setBusy(false); }
  }
  return <form className="checkout-form" onSubmit={submit}>
    {sent && <div className="form-success" role="status">Thanks for reaching out. Your message has been received.</div>}
    <div className="field"><label htmlFor="contact-name">Name</label><input id="contact-name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></div>
    <div className="field"><label htmlFor="contact-email">Email address</label><input id="contact-email" required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></div>
    <div className="field"><label htmlFor="contact-message">How can we help?</label><textarea id="contact-message" required minLength={10} maxLength={3000} value={message} onChange={(event) => setMessage(event.target.value)} /></div>
    {error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary" disabled={busy}>{busy ? "Sending..." : "Send message"}</button>
  </form>;
}
