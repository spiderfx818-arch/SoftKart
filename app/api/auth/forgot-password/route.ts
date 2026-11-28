import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const requestSchema = z.object({ email: z.string().email().max(254) });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  if (!checkRateLimit(`reset:${ip}:${email}`, 4, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many recovery attempts. Please try again later." }, { status: 429 });
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!apiKey || !from || !siteUrl) {
    return NextResponse.json({ error: "Password recovery email is not configured. Contact support or configure RESEND_API_KEY, EMAIL_FROM, and NEXT_PUBLIC_SITE_URL." }, { status: 503 });
  }
  const user = getDb().prepare("SELECT id, name, email FROM users WHERE email = ? COLLATE NOCASE").get(email) as { id: string; name: string; email: string } | undefined;
  if (!user) return NextResponse.json({ ok: true, message: "If an account exists for that email, a recovery link will be sent." });

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const db = getDb();
  db.prepare("UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0").run(user.id);
  db.prepare("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', '+1 hour'))").run(tokenHash, user.id);
  const resetUrl = new URL("/reset-password", siteUrl);
  resetUrl.searchParams.set("token", token);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [user.email], subject: "Reset your SoftKart password",
        html: `<p>Hello ${user.name.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char))},</p><p><a href="${resetUrl.toString()}">Reset your SoftKart password</a></p><p>This link expires in one hour. If you did not request it, you can ignore this email.</p>`
      }),
      cache: "no-store"
    });
    if (!response.ok) {
      db.prepare("UPDATE password_resets SET used = 1 WHERE token_hash = ?").run(tokenHash);
      console.error("Password recovery email provider rejected the request.", response.status);
      return NextResponse.json({ error: "The recovery email could not be sent. Please try again later or contact support." }, { status: 502 });
    }
  } catch (error) {
    db.prepare("UPDATE password_resets SET used = 1 WHERE token_hash = ?").run(tokenHash);
    console.error("Password recovery email delivery failed.", error);
    return NextResponse.json({ error: "The recovery email could not be sent. Please try again later or contact support." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, message: "If an account exists for that email, a recovery link will be sent." });
}
