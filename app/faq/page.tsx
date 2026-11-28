import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Frequently asked questions" };

const questions = [
  ["What is a digital product?", "A digital product is a file, software, template, or learning resource delivered online rather than shipped to you."],
  ["How do I receive my purchase?", "After your payment is confirmed, sign in and open My Account. Eligible purchases will have a download link there. Pending or failed payments do not unlock downloads."],
  ["What payment methods can I use?", "When Razorpay is configured, checkout uses its secure payment flow in Indian rupees. This local starter also has a clearly marked test-only checkout; it does not collect money and must not be used as a real payment."],
  ["What does “test only” mean?", "Products marked as demo and orders created in test mode are for local development. A test order never represents real money collected, and its sample download is not the commercial product."],
  ["Can I use a product commercially?", "Licenses differ by product. Check the product page and the terms delivered with your purchase before using it in a commercial project."],
  ["Can I get a refund?", "Digital purchases may be eligible for a refund in specific cases. Read the Refund Policy and contact support with your order details."],
  ["I cannot access a download. What should I do?", "Confirm you are signed into the account used at checkout and that the order shows a verified payment status. If it still does not work, contact our support team."],
  ["How do I reset my password?", "Password recovery email is disabled until an email provider is configured. If you have lost access, contact support for help."],
  ["How can a maker list a product?", "The current starter marketplace manages listings through a protected admin dashboard. Contact the team to discuss maker onboarding."]
];

export default function FAQPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">A few helpful answers</div><h1>Good questions, clear answers.</h1><p>Here are the things people most often want to know. If something is missing, <Link href="/contact" className="text-link">we are here to help</Link>.</p></div></section>
    <section className="shell faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
  </>;
}
