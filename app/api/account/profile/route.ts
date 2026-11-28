import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(254)
});

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Profile details are invalid." }, { status: 400 });
  try {
    getDb().prepare("UPDATE users SET name = ?, email = ? WHERE id = ?").run(parsed.data.name, parsed.data.email.toLowerCase(), session.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "That email belongs to another account." }, { status: 409 });
    throw error;
  }
}
