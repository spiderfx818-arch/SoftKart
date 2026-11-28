import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyPaymentSignature, verifyWebhookSignature } from "@/lib/payment-signature";
import { calculateOrderTotal } from "@/lib/pricing";

describe("order pricing", () => {
  it("calculates quantities and percentage discounts in paise", () => {
    expect(calculateOrderTotal([
      { pricePaise: 129900, quantity: 2 },
      { pricePaise: 49900, quantity: 1 }
    ], 10)).toBe(278730);
  });

  it("rejects invalid quantities and discounts", () => {
    expect(() => calculateOrderTotal([{ pricePaise: 100, quantity: 0 }])).toThrow("Order line is invalid.");
    expect(() => calculateOrderTotal([{ pricePaise: 100, quantity: 1 }], 100)).toThrow("Discount percentage must be between 0 and 90.");
  });
});

describe("payment signatures", () => {
  const secret = "local-test-secret";

  it("accepts only the exact payment order and payment identifiers", () => {
    const signature = createHmac("sha256", secret).update("order_1|payment_1").digest("hex");
    expect(verifyPaymentSignature("order_1", "payment_1", signature, secret)).toBe(true);
    expect(verifyPaymentSignature("order_2", "payment_1", signature, secret)).toBe(false);
    expect(verifyPaymentSignature("order_1", "payment_1", "invalid", secret)).toBe(false);
  });

  it("verifies webhook signatures against the raw request body", () => {
    const body = '{"event":"payment.captured"}';
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(`${body} `, signature, secret)).toBe(false);
  });
});
