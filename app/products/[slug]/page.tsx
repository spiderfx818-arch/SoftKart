import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Download, LockKeyhole } from "lucide-react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { getProductBySlug, getProducts } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return product ? { title: product.name, description: product.subtitle, openGraph: { title: product.name, description: product.subtitle } } : { title: "Product not found" };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const related = getProducts().filter((item) => item.category_id === product.category_id && item.id !== product.id).slice(0, 3);
  const features = JSON.parse(product.features_json) as string[];
  const realCheckoutUnavailable = process.env.PAYMENT_MODE === "razorpay" && (product.is_demo === 1 || !product.download_path);

  return <>
    <div className="shell" style={{ paddingTop: 23 }}><Link className="text-link" href="/products"><ArrowLeft size={14} /> Back to the collection</Link></div>
    <section className="shell product-detail">
      <div className={`detail-cover cover-${product.cover_key}`}>{product.image_path ? <img src={`/api/products/${encodeURIComponent(product.id)}/image`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 17 }} /> : <div className="cover-art"><Download /><span>{product.name.split(" ")[0]}</span></div>}</div>
      <div className="detail-content">
        <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href={`/products?category=${product.category_id}`}>{product.category_name}</Link></div>
        <div className="eyebrow">{product.category_name}</div>
        <h1>{product.name}</h1>
        <p className="detail-subtitle">{product.subtitle}</p>
        <div className="detail-rating"><span className="product-badge" style={{ position: "static" }}>{product.is_demo ? "Demo data" : "Thoughtfully selected"}</span><span>Digital download</span></div>
        {product.is_demo ? <div className="notice" style={{ margin: "10px 0" }}>Demo catalog item. The included sample download is for local testing and is not the commercial product.</div> : null}
        <div className="detail-price">₹{(product.price_paise / 100).toLocaleString("en-IN")}{product.compare_at_paise ? <del>₹{(product.compare_at_paise / 100).toLocaleString("en-IN")}</del> : null}</div>
        <p className="detail-copy">{product.description}</p>
        {realCheckoutUnavailable ? <div className="notice" style={{ margin: "14px 0" }}>This listing is demo content or its download file is not configured, so it cannot be purchased with real money.</div> : null}
        <ul className="feature-list">{features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul>
        <div className="license-note"><LockKeyhole size={15} /><span><strong>License:</strong> {product.license}. Check the included terms for full details.</span></div>
        <div className="detail-actions">{!realCheckoutUnavailable && <AddToCartButton product={{ id: product.id, slug: product.slug, name: product.name, subtitle: product.subtitle, price: product.price_paise, cover: product.cover_key, category: product.category_id }} />}<Link className="button button-outline" href="/cart">View cart <ArrowRight size={14} /></Link></div>
        <p className="secure-note"><LockKeyhole size={12} /> Download access is available once payment is verified.</p>
      </div>
    </section>
    {related.length > 0 && <section className="section section-muted"><div className="shell"><div className="section-heading"><div><div className="eyebrow">Same kind of good</div><h2>You might like these, too.</h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></div></section>}
  </>;
}
