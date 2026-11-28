"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartEntry = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  cover: string;
  category: string;
  quantity: number;
};

type CartContextValue = {
  items: CartEntry[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (product: Omit<CartEntry, "quantity">) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("softkart-cart");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed.filter((item): item is CartEntry =>
          item && typeof item.id === "string" && typeof item.name === "string" &&
          Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10
        ));
      }
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("softkart-cart", JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((product: Omit<CartEntry, "quantity">) => {
    setItems((current) => {
      const found = current.find((item) => item.id === product.id);
      if (found) return current.map((item) => item.id === product.id ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item);
      return [...current, { ...product, quantity: 1 }];
    });
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) => quantity <= 0 ? current.filter((item) => item.id !== id) :
      current.map((item) => item.id === id ? { ...item, quantity: Math.min(10, quantity) } : item));
  }, []);
  const removeItem = useCallback((id: string) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const clearCart = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items, count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    hydrated, addItem, setQuantity, removeItem, clearCart
  }), [items, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
