import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const customers = getDb().prepare(`
    SELECT u.id, u.name, u.email, u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
      (SELECT COALESCE(SUM(total_paise), 0) FROM orders o WHERE o.user_id = u.id AND o.status = 'paid') AS paid_total
    FROM users u WHERE u.role = 'customer' ORDER BY u.created_at DESC LIMIT 200
  `).all();
  return NextResponse.json({ customers });
}
