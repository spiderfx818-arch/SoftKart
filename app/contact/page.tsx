import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Contact and support" };

export default function ContactPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">A human is here to help</div><h1>Let's figure it out together.</h1><p>Questions about a product, an order, or anything else? Send us a note and we will get back to you.</p></div></section>
    <section className="shell" style={{ padding: "35px 0 70px" }}><div className="form-card" style={{ maxWidth: 650 }}><h2>Send us a message</h2><ContactForm /></div></section>
  </>;
}
