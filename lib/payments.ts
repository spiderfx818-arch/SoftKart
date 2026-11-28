import "server-only";
import { verifyPaymentSignature, verifyWebhookSignature } from "@/lib/payment-signature";

export { verifyPaymentSignature, verifyWebhookSignature };

export type RazorpayOrder = { id: string; amount: number; currency: string };

export async function createRazorpayOrder(amountPaise: number, receipt: string): Promise<RazorpayOrder> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay keys are not configured.");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Razorpay order creation failed (${response.status}).`);
  return await response.json() as RazorpayOrder;
}

