import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">The important details</div><h1>Terms of service.</h1><p>Effective date: November 28, 2026. Have your counsel review this sample before a commercial launch.</p></div></section>
    <article className="shell legal-copy">
      <p>These terms apply to your use of SoftKart. By using the service, you agree to follow these terms and all applicable laws. These starter terms are not legal advice and must be adapted for the operating company and jurisdiction.</p>
      <h2>Accounts</h2><p>You are responsible for keeping your login details secure and for activity under your account. Provide accurate information and contact us if you suspect unauthorized access.</p>
      <h2>Digital products and licenses</h2><p>Products are delivered digitally. A purchase grants only the license described on the product page and in the product's included terms. Unless a license says otherwise, do not redistribute, resell, or share product files.</p>
      <h2>Prices, orders, and payment</h2><p>Prices are shown in Indian rupees. An order is not complete until payment is confirmed by the payment provider. Test-mode orders are clearly marked, collect no money, and do not constitute a real commercial transaction.</p>
      <h2>Acceptable use</h2><p>Do not misuse the service, attempt to access another person's account or files, interfere with security controls, or use the marketplace to infringe another person's rights.</p>
      <h2>Availability and liability</h2><p>We aim to keep the service available and product descriptions accurate, but the service is provided subject to applicable law. These terms do not limit rights that cannot legally be excluded.</p>
      <h2>Changes and contact</h2><p>We may update these terms and will post the current version here. Questions can be sent using the <a href="/contact">contact form</a>.</p>
    </article>
  </>;
}
