import Link from "next/link";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, Code2, GraduationCap, Layers, Sparkles, WandSparkles } from "lucide-react";
import type { Product } from "@/lib/db";

const icons = [BriefcaseBusiness, Code2, BookOpen, Layers, WandSparkles, GraduationCap];

export function ProductCover({ cover, category, label, compact = false }: { cover: string; category: string; label: string; compact?: boolean }) {
  const Icon = icons[Math.max(0, ["templates", "software", "ebooks", "design-assets", "ai-tools", "courses"].indexOf(category))] ?? Sparkles;
  return <div className={`product-cover cover-${cover}`} aria-label={`${label} product artwork`}>
    <div className="cover-art"><Icon aria-hidden="true" /><span>{label.split(" ")[0]}</span></div>
  </div>;
}

export function ProductCard({ product }: { product: Product }) {
  const price = (product.price_paise / 100).toLocaleString("en-IN");
  const compareAt = product.compare_at_paise ? (product.compare_at_paise / 100).toLocaleString("en-IN") : null;
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
        <div className={`product-cover cover-${product.cover_key}`}>
          {product.image_path
            ? <img src={`/api/products/${encodeURIComponent(product.id)}/image`} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <div className="cover-art"><Sparkles aria-hidden="true" /><span>{product.name.split(" ")[0]}</span></div>}
          {product.is_demo ? <span className="product-badge">Demo data</span> : product.is_featured ? <span className="product-badge">Featured</span> : null}
        </div>
      </Link>
      <div className="product-info">
        <div className="product-category">{product.category_name}</div>
        <Link href={`/products/${product.slug}`}><h3>{product.name}</h3></Link>
        <p className="product-subtitle">{product.subtitle}</p>
        <div className="product-meta">
          <div className="product-price">₹{price}{compareAt && <del>₹{compareAt}</del>}</div>
          <div className="product-rating">Digital</div>
        </div>
      </div>
    </article>
  );
}
