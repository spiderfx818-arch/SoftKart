import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, Boxes, BrainCircuit, Check, Code2, Download, GraduationCap, Layers3, LockKeyhole, Sparkles, Zap } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

const categories = [
  { title: "Software", slug: "software", description: "Tools that make work flow", icon: Code2 },
  { title: "Templates", slug: "templates", description: "A thoughtful head start", icon: Boxes },
  { title: "E-books", slug: "ebooks", description: "Ideas worth keeping", icon: BookOpen },
  { title: "Design Assets", slug: "design-assets", description: "Details that make it yours", icon: Layers3 },
  { title: "AI Tools", slug: "ai-tools", description: "More room for good ideas", icon: BrainCircuit },
  { title: "Courses", slug: "courses", description: "Learn something you can use", icon: GraduationCap }
];

export default function HomePage() {
  const products = getFeaturedProducts();
  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot" /> A little more good in your day</div>
            <h1>Good tools make <span>good work</span> feel easier.</h1>
            <p className="hero-copy">A considered collection of digital products for the way you think, make, and get things done.</p>
            <div className="hero-buttons">
              <Link className="button button-primary" href="/products">Find your next favourite <ArrowRight size={15} /></Link>
              <Link className="button button-outline" href="/about">Get to know us</Link>
            </div>
            <div className="social-proof"><span className="benefit-icon" style={{ width: 29, height: 29, flexBasis: 29, borderRadius: "50%" }}><Check size={14} /></span><div>Thoughtfully picked for your next good idea.</div></div>
          </div>
          <div className="hero-art" aria-label="SoftKart digital products illustration">
            <div className="hero-orbit" />
            <div className="hero-product"><span className="tiny-label">A little more focus</span><div><h3>Make room for good work.</h3><p>Tools for wherever you are going.</p></div></div>
            <div className="floating-chip chip-one"><Zap size={15} /> Ready when you are</div>
            <div className="floating-chip chip-two"><Download size={15} /> Yours in a click</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">A good place to begin</div><h2>A little something for every kind of work.</h2><p>Browse by the things you want to make, learn, or make easier.</p></div><Link className="text-link" href="/products">Explore everything <ArrowRight size={14} /></Link></div>
          <div className="category-grid">{categories.map(({ title, slug, description, icon: Icon }) => <Link className="category-card" href={`/products?category=${slug}`} key={slug}><span className="category-icon"><Icon size={19} /></span><h3>{title}</h3><p>{description}</p></Link>)}</div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">Picked with care</div><h2>Good things, worth a closer look.</h2><p>Small, useful digital products that can make a real difference to your day.</p></div><Link className="text-link" href="/products">See all products <ArrowRight size={14} /></Link></div>
          <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">The SoftKart difference</div><h2>Digital goods. Human-sized service.</h2><p>Buying online should feel as considered as the things you take home.</p></div></div>
          <div className="benefits">
            <div className="benefit"><span className="benefit-icon"><BadgeCheck size={19} /></span><div><h3>Chosen with intention</h3><p>Useful, well-made digital products that earn their place in your toolkit.</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Download size={19} /></span><div><h3>Yours right away</h3><p>Access your purchases from your account when your payment is confirmed.</p></div></div>
            <div className="benefit"><span className="benefit-icon"><LockKeyhole size={19} /></span><div><h3>Checkout you can trust</h3><p>Payments are verified securely. We never store your card details.</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Sparkles size={19} /></span><div><h3>Here when you need us</h3><p>Real help for product questions, account access, and getting started.</p></div></div>
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">Made for real life</div><h2>What a good digital purchase should feel like.</h2></div></div>
          <div className="testimonial-grid">
            <article className="testimonial"><span className="category-icon"><Check size={18} /></span><blockquote>“Clear about what you are getting. No surprises, just useful things that do what they say.”</blockquote><div className="testimonial-person"><span className="testimonial-avatar">01</span><div><strong>Clarity, from the start</strong><span>Product pages explain the important details</span></div></div></article>
            <article className="testimonial"><span className="category-icon"><Download size={18} /></span><blockquote>“A straightforward checkout, then your files are ready when your payment is confirmed.”</blockquote><div className="testimonial-person"><span className="testimonial-avatar">02</span><div><strong>Simple, secure access</strong><span>Downloads tied to verified purchases</span></div></div></article>
            <article className="testimonial"><span className="category-icon"><Sparkles size={18} /></span><blockquote>“Good independent makers deserve a thoughtful place to share what they create.”</blockquote><div className="testimonial-person"><span className="testimonial-avatar">03</span><div><strong>Made with makers in mind</strong><span>A marketplace with a human point of view</span></div></div></article>
          </div>
        </div>
      </section>

      <section className="section"><div className="shell"><div className="newsletter"><div><h2>Ready to make room for good work?</h2><p>Find a tool, template, or idea that fits the way you work.</p></div><Link className="button button-primary" href="/products">Explore the marketplace <ArrowRight size={15} /></Link></div></div></section>
    </>
  );
}
