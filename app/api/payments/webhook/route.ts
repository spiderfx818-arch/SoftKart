import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/payments";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (rawBody.length > 1024 * 1024) return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  const signature = request.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature || !verifyWebhookSignature(rawBody, signature, secret)) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  let event: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string; status?: string } } } };
  try { event = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 }); }
  if (event.event !== "payment.captured") return NextResponse.json({ received: true });
  const payment = event.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id || !payment.amount || payment.currency !== "INR" || payment.status !== "captured") {
    return NextResponse.json({ error: "Payment event is missing required fields." }, { status: 400 });
  }
  const db = getDb();
  const order = db.prepare("SELECT id, total_paise, status FROM orders WHERE provider_order_id = ?").get(payment.order_id) as
    { id: string; total_paise: number; status: string } | undefined;
  if (!order) return NextResponse.json({ received: true });
  if (order.total_paise !== payment.amount) return NextResponse.json({ error: "Captured amount does not match the order." }, { status: 409 });
  db.prepare("UPDATE orders SET status = 'paid', provider_payment_id = ? WHERE id = ? AND status = 'pending'").run(payment.id, order.id);
  return NextResponse.json({ received: true });
}
