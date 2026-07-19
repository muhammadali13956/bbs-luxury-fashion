import { create } from "zustand";
import type { CartLine, Product } from "@/types";

interface CartState {
  items: CartLine[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  add: (product: Product, size: string | null, color: string | null, quantity?: number) => Promise<void>;
  remove: (productId: string, size: string | null, color: string | null) => Promise<void>;
  setQuantity: (productId: string, size: string | null, color: string | null, quantity: number) => Promise<void>;
  clear: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: async () => {
    const res = await fetch("/api/cart");
    if (!res.ok) return;
    const { items } = await res.json();
    set({ items, hydrated: true });
  },

  add: async (product, size, color, quantity = 1) => {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, size, color, quantity }),
    });
    if (!res.ok) return;
    const { items } = await res.json();
    set({ items });
  },

  remove: async (productId, size, color) => {
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, size, color }),
    });
    if (!res.ok) return;
    const { items } = await res.json();
    set({ items });
  },

  setQuantity: async (productId, size, color, quantity) => {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, size, color, quantity }),
    });
    if (!res.ok) return;
    const { items } = await res.json();
    set({ items });
  },

  clear: () => set({ items: [] }),
}));
