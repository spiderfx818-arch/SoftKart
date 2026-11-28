"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Menu, Search, ShoppingBag, Sparkles, UserRound, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";

const categories = [
  { label: "Software", slug: "software" }, { label: "Templates", slug: "templates" },
  { label: "E-books", slug: "ebooks" }, { label: "Design Assets", slug: "design-assets" },
  { label: "AI Tools", slug: "ai-tools" }, { label: "Courses", slug: "courses" }
];

export function Header() {
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/products?q=${encodeURIComponent(value)}` : "/products");
    setMobileOpen(false);
  }

  return (
    <>
      <div className="topline"><div className="shell topline-inner"><Sparkles size={13} /> Thoughtful digital tools, delivered instantly <span>·</span> A little something for your next big idea</div></div>
      <header className="site-header">
        <div className="shell header-main">
          <button className="mobile-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link className="brand" href="/" aria-label="SoftKart home">
            <span className="brand-mark"><BriefcaseBusiness size={19} strokeWidth={2.2} /></span> softkart
          </Link>
          <form className="searchbar" role="search" onSubmit={search}>
            <Search size={16} aria-hidden="true" />
            <input aria-label="Search digital products" placeholder="Find your next favourite thing..." value={query} onChange={(event) => setQuery(event.target.value)} />
            <button type="submit" className="sr-only">Search</button>
          </form>
          <div className="header-actions">
            <Link className="header-link" href="/account"><UserRound size={17} /><span>Account</span></Link>
            <Link className="header-link cart-link" href="/cart" aria-label={`Cart, ${count} items`}><ShoppingBag size={18} /><span>Cart</span>{count > 0 && <span className="cart-count">{count}</span>}</Link>
            {pathname === "/admin" ? <Link className="header-link" href="/products"><ArrowRight size={16} /><span>Shop</span></Link> : null}
          </div>
        </div>
        <nav className="category-nav" aria-label="Product categories"><div className="shell category-nav-inner">
          <Link href="/products">All products</Link>
          {categories.map((category) => <Link key={category.slug} href={`/products?category=${category.slug}`}>{category.label}</Link>)}
          <Link href="/about">Our story</Link>
        </div></nav>
        {mobileOpen && <nav className="shell mobile-nav" aria-label="Mobile navigation">
          <Link href="/products" onClick={() => setMobileOpen(false)}>All products</Link>
          {categories.map((category) => <Link key={category.slug} href={`/products?category=${category.slug}`} onClick={() => setMobileOpen(false)}>{category.label}</Link>)}
          <Link href="/about" onClick={() => setMobileOpen(false)}>Our story</Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)}>Contact and support</Link>
        </nav>}
      </header>
    </>
  );
}
