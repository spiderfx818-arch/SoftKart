import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession, isSessionSecretConfigured } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { credentialsSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSessionSecretConfigured()) return NextResponse.json({ error: "Sign-in is unavailable. Configure SESSION_SECRET on the server." }, { status: 503 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  if (!checkRateLimit(`login:${ip}:${email}`, 8, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const user = getDb().prepare("SELECT id, name, email, password_hash, role FROM users WHERE email = ? COLLATE NOCASE").get(email) as
    { id: string; name: string; email: string; password_hash: string; role: "customer" | "admin" } | undefined;
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  return NextResponse.json({ ok: true });
}
