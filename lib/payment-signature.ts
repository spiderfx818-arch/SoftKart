import { createHmac, timingSafeEqual } from "node:crypto";

function matchesHmac(message: string, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(message).digest("hex");
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const provided = Buffer.from(signature, "hex");
  const expectedBytes = Buffer.from(expected, "hex");
  return provided.length === expectedBytes.length && timingSafeEqual(provided, expectedBytes);
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  return matchesHmac(`${orderId}|${paymentId}`, signature, secret);
}

export function verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
  return matchesHmac(body, signature, secret);
}
