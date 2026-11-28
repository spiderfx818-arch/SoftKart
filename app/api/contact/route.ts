import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your message." }, { status: 400 });
  getDb().prepare("INSERT INTO contact_requests (id, name, email, message) VALUES (?, ?, ?, ?)").run(
    randomUUID(), parsed.data.name, parsed.data.email.toLowerCase(), parsed.data.message
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}
