import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createDownloadToken } from "@/lib/download-token";

export async function POST(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to access your downloads." }, { status: 401 });
  const { productId } = await params;
  const order = getDb().prepare(`
    SELECT o.id FROM orders o JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = ? AND oi.product_id = ? AND o.status IN ('paid', 'test_paid')
    ORDER BY o.created_at DESC LIMIT 1
  `).get(session.id, productId) as { id: string } | undefined;
  if (!order) return NextResponse.json({ error: "A verified purchase is required to download this product." }, { status: 403 });
  const token = await createDownloadToken(session.id, productId, order.id);
  return NextResponse.json({ url: `/api/downloads/${encodeURIComponent(productId)}?token=${encodeURIComponent(token)}` });
}
