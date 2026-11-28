"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({ product }: { product: { id: string; slug: string; name: string; subtitle: string; price: number; cover: string; category: string } }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  return <button className="button button-primary" onClick={() => { addItem(product); setAdded(true); window.setTimeout(() => setAdded(false), 1500); }}>
    {added ? <><Check size={15} /> Added to cart</> : <><ShoppingBag size={15} /> Add to cart</>}
  </button>;
}
