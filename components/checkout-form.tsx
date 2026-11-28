"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, LockKeyhole } from "lucide-react";
import { useCart } from "@/components/cart-provider";

type Props = { customer: { name: string; email: string } };
type CheckoutOrder = { orderId: string; mode: "demo" | "razorpay"; amountPaise: number; currency: string; razorpayOrderId?: string; keyId?: string; message?: string };
type RazorpaySuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description: string; order_id: string;
  prefill: { name: string; email: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
};
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => { open: () => void } } }

export function CheckoutForm({ customer }: Props) {
  const { items, subtotal, hydrated, clearCart } = useCart();
  const router = useRouter();
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [couponCode, setCouponCode] = useState("");
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(false);

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items.length) { setError("Your cart is empty. Add a product before checking out."); return; }
    if (process.env.NEXT_PUBLIC_PAYMENT_MODE === "razorpay" && !razorpayReady) { setError("Secure payment checkout is still loading. Please wait a moment and try again."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/checkout/create", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, couponCode: couponCode.trim() || undefined, items: items.map(({ id, quantity }) => ({ productId: id, quantity })) })
      });
      const data = await response.json() as CheckoutOrder & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "We could not start checkout.");
      setOrder(data);
      if (data.mode === "razorpay") {
        if (!window.Razorpay || !data.razorpayOrderId || !data.keyId) throw new Error("Secure payment checkout is not ready. Your order is still pending; contact support before trying again.");
        const checkout = new window.Razorpay({
          key: data.keyId, amount: data.amountPaise, currency: data.currency, name: "SoftKart",
          description: "Digital products", order_id: data.razorpayOrderId, prefill: { name, email },
          handler: async (payment) => {
            try {
              const verified = await fetch("/api/checkout/verify", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId: data.orderId, ...payment })
              });
              const result = await verified.json() as { error?: string; status?: string };
              if (!verified.ok || result.status !== "paid") throw new Error(result.error ?? "Payment is not confirmed yet. Your order remains pending.");
              clearCart(); setMessage("Payment verified. Your digital products are ready in your account."); router.push("/account?purchase=verified");
            } catch (verificationError) { setError(verificationError instanceof Error ? verificationError.message : "Could not verify the payment."); }
          },
          modal: { ondismiss: () => setMessage("Checkout closed. No payment confirmation was recorded; your order remains pending.") }
        });
        checkout.open();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  async function completeDemoOrder() {
    if (!order || order.mode !== "demo") return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/checkout/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.orderId, mode: "demo" })
      });
      const result = await response.json() as { error?: string; status?: string; message?: string };
      if (!response.ok || result.status !== "test_paid") throw new Error(result.error ?? "The test checkout did not complete.");
      clearCart(); router.push("/account?purchase=test");
    } catch (err) { setError(err instanceof Error ? err.message : "The test checkout could not be completed."); }
    finally { setBusy(false); }
  }

  if (!hydrated) return <p>Loading checkout...</p>;
  if (!items.length && !order) return <div className="notice">Your cart is empty. <Link href="/products">Explore products</Link>.</div>;

  return <>
    {process.env.NEXT_PUBLIC_PAYMENT_MODE === "razorpay" && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" onReady={() => setRazorpayReady(true)} />}
    <div className="checkout-layout">
      <form className="form-card" onSubmit={createOrder}>
        <h2>Your details</h2>
        <div className="checkout-form">
          <div className="field"><label htmlFor="checkout-name">Name</label><input id="checkout-name" required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></div>
          <div className="field"><label htmlFor="checkout-email">Email for your order</label><input id="checkout-email" required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className="field"><label htmlFor="coupon">Coupon code <span style={{ fontWeight: 400 }}>(optional)</span></label><input id="coupon" maxLength={40} placeholder="Enter your code" value={couponCode} onChange={(event) => setCouponCode(event.target.value)} /></div>
          {error && <div className="form-error" role="alert">{error}</div>}
          {message && <div className="form-success" role="status">{message}</div>}
          {order?.mode === "demo" ? <>
            <div className="notice"><strong>TEST MODE ONLY:</strong> No real payment will be taken. Continuing creates a test order for local development; it does not represent money collected.</div>
            <button type="button" className="button button-dark" disabled={busy} onClick={completeDemoOrder}><CheckCircle2 size={15} /> {busy ? "Completing test order..." : "Complete local test checkout"}</button>
          </> : order?.mode === "razorpay" ? <div className="notice">A secure Razorpay payment window was opened. Your order is not complete until the payment is verified.</div> :
            <button className="button button-primary" type="submit" disabled={busy || (process.env.NEXT_PUBLIC_PAYMENT_MODE === "razorpay" && !razorpayReady)}>{busy ? "Preparing secure checkout..." : "Continue to secure checkout"}</button>}
          <p className="secure-note"><LockKeyhole size={12} /> Card details are handled by the payment provider and are never stored by SoftKart.</p>
        </div>
      </form>
      <aside className="summary-card"><h2>Order summary</h2>{items.map((item) => <div className="summary-row" key={item.id}><span>{item.name} × {item.quantity}</span><span>₹{((item.price * item.quantity) / 100).toLocaleString("en-IN")}</span></div>)}<div className="summary-row"><span>Delivery</span><span>Digital</span></div><div className="summary-total"><span>Estimated total</span><span>₹{(subtotal / 100).toLocaleString("en-IN")}</span></div><p className="secure-note">Final amount is recalculated securely on the server.</p></aside>
    </div>
  </>;
}
