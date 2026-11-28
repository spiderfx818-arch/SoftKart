import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPolicyPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">The important details</div><h1>Privacy policy.</h1><p>Effective date: November 28, 2026. This starter text should be reviewed by your legal adviser before launch.</p></div></section>
    <article className="shell legal-copy">
      <p>SoftKart ("we", "us") respects your privacy. This policy explains how this marketplace collects, uses, and protects information when you browse or make a purchase. Replace this sample policy with terms tailored to the operating business and applicable laws before accepting real customers.</p>
      <h2>Information we collect</h2><p>When you create an account or place an order, we store your name, email address, password hash, order items, order total, and payment status. Contact messages are stored so the support team can respond. Passwords are hashed and are not stored in plain text.</p>
      <h2>Payments</h2><p>When configured, payments are processed by Razorpay. SoftKart does not collect or store card numbers, CVV codes, or bank credentials. Payment identifiers and verified transaction status may be retained to fulfil orders and prevent fraud.</p>
      <h2>Downloads and account security</h2><p>Download access is checked against your signed-in account and verified order status. Session cookies are HTTP-only and are used to keep you signed in. Do not share your account credentials or download links.</p>
      <h2>How we use information</h2><p>We use information to provide accounts, process orders, deliver purchased products, respond to support requests, protect the service, and meet legal obligations. We do not sell personal information.</p>
      <h2>Retention and your rights</h2><p>Order and tax records may need to be retained for legal and accounting purposes. You may request access, correction, or deletion of other account information by contacting support, subject to applicable law.</p>
      <h2>Security and contact</h2><p>We use reasonable technical controls, but no internet service can promise absolute security. For privacy questions or requests, use the <a href="/contact">contact form</a>.</p>
    </article>
  </>;
}
