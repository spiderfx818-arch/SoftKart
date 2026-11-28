import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Lightbulb, Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "About SoftKart" };

export default function AboutPage() {
  return <>
    <section className="page-hero"><div className="shell"><div className="eyebrow">A small idea with a useful purpose</div><h1>Good work deserves good tools.</h1><p>SoftKart is a considered home for the digital things that make work, learning, and creating feel a little easier.</p></div></section>
    <section className="shell about-grid">
      <div className="about-copy"><div className="eyebrow">Why SoftKart</div><h2>Less noise. More things that help.</h2><p>The internet has no shortage of downloads. Finding the ones that are clear, thoughtful, and genuinely useful can be a different story. SoftKart brings software, templates, e-books, design assets, AI tools, and courses together in one friendly place.</p><p>We want every product page to help you understand what you are buying, every checkout to be clear about payment, and every purchase to be easy to find again.</p><p>Our collection includes clearly labeled sample products while the marketplace is getting started. Real makers and their products can be added and managed through the protected admin dashboard.</p><Link className="button button-primary" href="/products">Browse the collection <ArrowRight size={14} /></Link></div>
      <div className="about-art"><div style={{ textAlign: "center" }}><Sparkles size={35} /><br /><span>Everything Digital.<br />Made Simple.</span></div></div>
    </section>
    <section className="section section-muted"><div className="shell"><div className="section-heading"><div><div className="eyebrow">What matters here</div><h2>Simple principles. Thoughtful details.</h2></div></div><div className="benefits">
      <div className="benefit"><span className="benefit-icon"><Lightbulb size={19} /></span><div><h3>Useful over noisy</h3><p>Good products should make their value and their details clear.</p></div></div>
      <div className="benefit"><span className="benefit-icon"><HeartHandshake size={19} /></span><div><h3>People, not just pixels</h3><p>Independent makers and customers deserve straightforward support.</p></div></div>
      <div className="benefit"><span className="benefit-icon"><Sparkles size={19} /></span><div><h3>Make it feel easy</h3><p>Clear choices, secure payment, and an account that keeps purchases in reach.</p></div></div>
    </div></div></section>
  </>;
}
