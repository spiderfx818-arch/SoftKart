import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Refund policy" };

export default function RefundPolicyPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">The important details</div><h1>Refund policy.</h1><p>Effective date: November 28, 2026. Review this sample with legal counsel and set a clear business policy before launch.</p></div></section>
    <article className="shell legal-copy">
      <p>Digital goods can be accessed soon after purchase, so refund eligibility depends on the circumstances and applicable consumer laws. Nothing in this policy limits any statutory consumer rights.</p>
      <h2>When to contact us</h2><p>Contact us promptly if a file is missing or corrupted, a product is materially different from its description, you were charged more than once, or you believe a payment was made without authorization.</p>
      <h2>How to request help</h2><p>Send your order reference and a description of the issue through our <Link href="/contact">support form</Link>. We may ask for details needed to investigate. We aim to respond as soon as reasonably possible.</p>
      <h2>Refunds and payment providers</h2><p>If a refund is approved, it will be issued to the original payment method where supported. Processing time depends on the payment provider. SoftKart does not store payment card details.</p>
      <h2>Test orders</h2><p>Local test-mode orders are simulated for development, do not collect money, and cannot be refunded as real transactions.</p>
    </article>
  </>;
}
