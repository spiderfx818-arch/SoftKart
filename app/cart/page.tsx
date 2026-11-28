"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem, hydrated } = useCart();
  if (!hydrated) return <section className="shell cart-page"><h1>Your cart</h1><p>Loading your saved cart...</p></section>;
  if (!items.length) return <section className="shell cart-page"><h1>Your cart</h1><div className="empty-state"><ShoppingBag size={30} /><h2>A good find is waiting.</h2><p>Your cart is empty for now. Browse around and see what feels right.</p><Link className="button button-primary" href="/products">Browse the collection <ArrowRight size={14} /></Link></div></section>;

  return <section className="shell cart-page">
    <h1>Your cart <span style={{ color: "#8793a4", fontSize: 15, fontWeight: 500 }}>({items.length} {items.length === 1 ? "item" : "items"})</span></h1>
    <div className="cart-layout">
      <div className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}>
        <Link href={`/products/${item.slug}`} className={`cart-thumb cover-${item.cover}`} aria-label={`View ${item.name}`}><BriefcaseBusiness /></Link>
        <div><Link href={`/products/${item.slug}`}><h3>{item.name}</h3></Link><p>{item.category}</p><div className="quantity-control"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity - 1)}><Minus size={12} /></button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity + 1)}><Plus size={12} /></button></div></div>
        <div className="cart-line-price">₹{((item.price * item.quantity) / 100).toLocaleString("en-IN")}<button className="remove-link" onClick={() => removeItem(item.id)}><Trash2 size={11} /> Remove</button></div>
      </article>)}</div>
      <aside className="summary-card"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><span>₹{(subtotal / 100).toLocaleString("en-IN")}</span></div><div className="summary-row"><span>Delivery</span><span>Instant download</span></div><div className="summary-total"><span>Total</span><span>₹{(subtotal / 100).toLocaleString("en-IN")}</span></div><Link className="button button-primary" href="/checkout">Continue to checkout <ArrowRight size={14} /></Link><p className="secure-note">Secure checkout · No physical shipping</p></aside>
    </div>
  </section>;
}
