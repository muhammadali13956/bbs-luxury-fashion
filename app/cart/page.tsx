"use client";

import { useEffect, useState } from "react";
import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/cursor/MagneticButton";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, hydrate, hydrated, remove, setQuantity } = useCartStore();
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const subtotal = items.reduce((sum, i) => sum + i.product.price_cents * i.quantity, 0);

  async function handleCheckout() {
    setCheckingOut(true);
    const res = await fetch("/api/checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else setCheckingOut(false);
  }

  return (
    <StoreChrome>
      <h1 className="mb-10 font-display text-4xl italic text-white">Your Bag</h1>

      {items.length === 0 ? (
        <p className="text-white/50">Your bag is empty. Time to fix that.</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((line) => (
              <GlassCard key={`${line.product.id}-${line.size}-${line.color}`} className="flex gap-4 p-4">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-white/5">
                  {line.product.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={line.product.images[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="font-display text-lg text-white">{line.product.name}</p>
                    <p className="text-xs text-white/40">
                      {line.size} {line.color && `· ${line.color}`}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={line.quantity}
                      onChange={(e) =>
                        setQuantity(line.product.id, line.size, line.color, Number(e.target.value))
                      }
                      className="w-16 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-center text-sm"
                    />
                    <button
                      data-cursor="hover"
                      onClick={() => remove(line.product.id, line.size, line.color)}
                      className="text-xs text-white/40 hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="whitespace-nowrap text-champagne">
                  {formatPrice(line.product.price_cents * line.quantity, line.product.currency)}
                </p>
              </GlassCard>
            ))}
          </div>

          <GlassCard strong className="h-fit p-6">
            <div className="flex justify-between text-white/70">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-white/40">Shipping and taxes calculated at checkout.</p>
            <MagneticButton
              className="mt-6 w-full justify-center"
              onClick={handleCheckout}
              disabled={checkingOut}
            >
              {checkingOut ? "Redirecting…" : "Checkout"}
            </MagneticButton>
          </GlassCard>
        </div>
      )}
    </StoreChrome>
  );
}
