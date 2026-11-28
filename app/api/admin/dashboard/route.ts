import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
      (SELECT COUNT(*) FROM products WHERE is_active = 1) AS products,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COALESCE(SUM(total_paise), 0) FROM orders WHERE status = 'paid') AS revenue_paise,
      (SELECT COUNT(*) FROM orders WHERE status = 'test_paid') AS test_orders
  `).get();
  return NextResponse.json({ stats });
}
