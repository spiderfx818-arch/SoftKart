import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { z } from "zod";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Za-z0-9_-]+$/),
  discountPercent: z.number().int().min(1).max(90),
  expiresAt: z.string().datetime().optional().or(z.literal(""))
});

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return NextResponse.json({ coupons: getDb().prepare("SELECT * FROM coupons ORDER BY code").all() });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Coupon details are invalid." }, { status: 400 });
  try {
    getDb().prepare("INSERT INTO coupons (code, discount_percent, expires_at) VALUES (?, ?, ?)").run(
      parsed.data.code.toUpperCase(), parsed.data.discountPercent, parsed.data.expiresAt || null
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "That coupon code already exists." }, { status: 409 });
    throw error;
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const code = new URL(request.url).searchParams.get("code");
  if (!code || code.length > 40) return NextResponse.json({ error: "A valid coupon code is required." }, { status: 400 });
  const result = getDb().prepare("DELETE FROM coupons WHERE code = ? COLLATE NOCASE").run(code);
  return result.changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Coupon not found." }, { status: 404 });
}
