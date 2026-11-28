import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession, isSessionSecretConfigured } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { registrationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSessionSecretConfigured()) return NextResponse.json({ error: "Account registration is unavailable. Configure SESSION_SECRET on the server." }, { status: 503 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });

  const { name, email, password } = parsed.data;
  const db = getDb();
  const id = randomUUID();
  try {
    db.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)").run(id, name, email.toLowerCase(), await bcrypt.hash(password, 12));
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    throw error;
  }
  await createSession({ id, name, email: email.toLowerCase(), role: "customer" });
  return NextResponse.json({ ok: true }, { status: 201 });
}
