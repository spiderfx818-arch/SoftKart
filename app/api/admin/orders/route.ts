import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const orders = getDb().prepare(`
    SELECT o.id, o.email, o.name, o.total_paise, o.status, o.payment_provider, o.created_at,
      (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
    FROM orders o ORDER BY o.created_at DESC LIMIT 200
  `).all();
  return NextResponse.json({ orders });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  if (!input || typeof input !== "object" || typeof (input as Record<string, unknown>).id !== "string" ||
      (input as Record<string, unknown>).status !== "cancelled") {
    return NextResponse.json({ error: "Only pending orders may be cancelled from the dashboard. Payment and refund states are provider-verified." }, { status: 400 });
  }
  const { id } = input as { id: string };
  const result = getDb().prepare("UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'pending'").run(id);
  if (!result.changes) return NextResponse.json({ error: "Pending order not found." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
