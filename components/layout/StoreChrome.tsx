"use client";

import { useEffect } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useCartStore } from "@/lib/cart-store";

export default function StoreChrome({ children }: { children: React.ReactNode }) {
  const hydrate = useCartStore((s) => s.hydrate);
  const hydrated = useCartStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-12">{children}</div>
      <Footer />
    </div>
  );
}
