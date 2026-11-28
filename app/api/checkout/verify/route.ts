import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { verifyPaymentSignature } from "@/lib/payments";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to complete checkout." }, { status: 401 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment response." }, { status: 400 }); }
  if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  const data = input as Record<string, unknown>;
  if (typeof data.orderId !== "string") return NextResponse.json({ error: "Missing order reference." }, { status: 400 });
  const db = getDb();
  const order = db.prepare("SELECT id, total_paise, status, payment_provider, provider_order_id FROM orders WHERE id = ? AND user_id = ?").get(data.orderId, session.id) as
    { id: string; total_paise: number; status: string; payment_provider: string; provider_order_id: string | null } | undefined;
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status === "paid" || order.status === "test_paid") return NextResponse.json({ ok: true, status: order.status });
  if (order.status !== "pending") return NextResponse.json({ error: "This order is not awaiting payment." }, { status: 409 });

  if (data.mode === "demo") {
    if (process.env.PAYMENT_MODE !== "demo" || order.payment_provider !== "demo") return NextResponse.json({ error: "Demo checkout is disabled." }, { status: 400 });
    const demoPaymentId = `test_${crypto.randomUUID()}`;
    db.prepare("UPDATE orders SET status = 'test_paid', provider_payment_id = ? WHERE id = ? AND user_id = ? AND status = 'pending'").run(demoPaymentId, order.id, session.id);
    return NextResponse.json({ ok: true, status: "test_paid", message: "DEMO ONLY — no real money was collected." });
  }

  if (order.payment_provider !== "razorpay" || !order.provider_order_id ||
      typeof data.razorpay_order_id !== "string" || typeof data.razorpay_payment_id !== "string" ||
      typeof data.razorpay_signature !== "string" || data.razorpay_order_id !== order.provider_order_id) {
    return NextResponse.json({ error: "Payment details did not match this order." }, { status: 400 });
  }
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !verifyPaymentSignature(order.provider_order_id, data.razorpay_payment_id, data.razorpay_signature, secret)) {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }

  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(data.razorpay_payment_id)}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${secret}`).toString("base64")}` },
    cache: "no-store"
  });
  if (!response.ok) return NextResponse.json({ error: "We could not confirm the payment status yet. Your order remains pending." }, { status: 502 });
  const payment = await response.json() as { order_id?: string; amount?: number; currency?: string; status?: string };
  if (payment.order_id !== order.provider_order_id || payment.amount !== order.total_paise || payment.currency !== "INR" || payment.status !== "captured") {
    return NextResponse.json({ error: "The payment has not been captured for this order." }, { status: 409 });
  }
  db.prepare("UPDATE orders SET status = 'paid', provider_payment_id = ? WHERE id = ? AND status = 'pending'").run(data.razorpay_payment_id, order.id);
  return NextResponse.json({ ok: true, status: "paid" });
}
