import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createRazorpayOrder } from "@/lib/payments";
import { calculateOrderTotal } from "@/lib/pricing";
import { checkRateLimit } from "@/lib/rate-limit";
import { isPrivateDownloadAvailable } from "@/lib/storage";
import { checkoutSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in before checking out." }, { status: 401 });
  if (!checkRateLimit(`checkout:${session.id}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many checkout attempts." }, { status: 429 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your order details." }, { status: 400 });

  const db = getDb();
  const requested = new Map<string, number>();
  for (const item of parsed.data.items) requested.set(item.productId, Math.min(10, (requested.get(item.productId) ?? 0) + item.quantity));
  const ids = [...requested.keys()];
  const placeholders = ids.map(() => "?").join(",");
  const products = db.prepare(`SELECT id, price_paise, download_path, is_demo FROM products WHERE is_active = 1 AND id IN (${placeholders})`).all(...ids) as
    { id: string; price_paise: number; download_path: string; is_demo: number }[];
  if (products.length !== ids.length) return NextResponse.json({ error: "One or more products are no longer available. Refresh your cart and try again." }, { status: 400 });
  const couponCode = parsed.data.couponCode?.toUpperCase();
  let discountPercent = 0;
  if (couponCode) {
    const coupon = db.prepare("SELECT discount_percent, expires_at FROM coupons WHERE code = ? COLLATE NOCASE AND active = 1").get(couponCode) as { discount_percent: number; expires_at: string | null } | undefined;
    if (!coupon || (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now())) return NextResponse.json({ error: "That coupon code is not valid." }, { status: 400 });
    discountPercent = coupon.discount_percent;
  }
  const total = calculateOrderTotal(products.map((product) => ({ pricePaise: product.price_paise, quantity: requested.get(product.id) ?? 0 })), discountPercent);
  if (total < 100) return NextResponse.json({ error: "The order total is below the payment provider minimum." }, { status: 400 });

  const orderId = randomUUID();
  const mode = process.env.PAYMENT_MODE ?? "demo";
  if (mode !== "demo" && mode !== "razorpay") return NextResponse.json({ error: "Payment mode is misconfigured. Contact the store administrator." }, { status: 503 });
  const deliverable = await Promise.all(products.map((product) =>
    mode === "demo" && product.is_demo === 1 && !product.download_path
      ? true
      : isPrivateDownloadAvailable(product.download_path)
  ));
  if (deliverable.some((available) => !available)) {
    return NextResponse.json({ error: "This product is not ready for checkout yet. No payment has been taken; please contact support." }, { status: 503 });
  }
  if (mode === "razorpay" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) return NextResponse.json({ error: "Razorpay is not configured. No payment has been taken." }, { status: 503 });

  let providerOrderId: string | null = null;
  if (mode === "razorpay") {
    try {
      const providerOrder = await createRazorpayOrder(total, orderId);
      providerOrderId = providerOrder.id;
    } catch (error) {
      console.error("Razorpay order creation failed.", error);
      return NextResponse.json({ error: "We could not start a secure payment. No payment has been taken." }, { status: 502 });
    }
  }

  const saveOrder = db.transaction(() => {
    db.prepare("INSERT INTO orders (id, user_id, email, name, total_paise, payment_provider, provider_order_id, coupon_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(orderId, session.id, parsed.data.email, parsed.data.name, total, mode === "demo" ? "demo" : "razorpay", providerOrderId, couponCode ?? null);
    const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, unit_price_paise) VALUES (?, ?, ?, ?)");
    for (const product of products) insertItem.run(orderId, product.id, requested.get(product.id), product.price_paise);
  });
  saveOrder();

  if (mode === "demo") {
    return NextResponse.json({ orderId, mode: "demo", amountPaise: total, currency: "INR", message: "DEMO ONLY — no real payment will be collected." }, { status: 201 });
  }
  return NextResponse.json({
    orderId, mode: "razorpay", amountPaise: total, currency: "INR",
    razorpayOrderId: providerOrderId, keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID
  }, { status: 201 });
}
