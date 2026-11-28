import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const schema = z.object({ token: z.string().min(32).max(128), password: z.string().min(8).max(128) });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`reset-submit:${ip}`, 8, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "The reset details are invalid." }, { status: 400 });
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const db = getDb();
  const reset = db.prepare("SELECT user_id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > datetime('now')").get(tokenHash) as { user_id: string } | undefined;
  if (!reset) return NextResponse.json({ error: "This password reset link is invalid or expired. Request a new one." }, { status: 400 });
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const complete = db.transaction(() => {
    const result = db.prepare("UPDATE password_resets SET used = 1 WHERE token_hash = ? AND used = 0 AND expires_at > datetime('now')").run(tokenHash);
    if (!result.changes) return false;
    db.prepare("UPDATE users SET password_hash = ?, session_version = session_version + 1 WHERE id = ?").run(passwordHash, reset.user_id);
    return true;
  });
  if (!complete()) return NextResponse.json({ error: "This password reset link is invalid or expired. Request a new one." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
