"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/cursor/MagneticButton";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export default function ProductDetail({ product }: { product: Product }) {
  const [size, setSize] = useState<string | null>(product.sizes?.[0] ?? null);
  const [color, setColor] = useState<string | null>(product.colors?.[0] ?? null);
  const [adding, setAdding] = useState(false);
  const add = useCartStore((s) => s.add);
  const router = useRouter();

  async function handleAdd() {
    setAdding(true);
    await add(product, size, color, 1);
    setAdding(false);
    router.push("/cart");
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <GlassCard className="aspect-[3/4] overflow-hidden p-3">
        {product.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full rounded-2xl object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-2xl bg-white/5 font-display text-4xl italic text-white/20">
            BBS
          </div>
        )}
      </GlassCard>

      <div>
        <h1 className="font-display text-4xl italic text-white">{product.name}</h1>
        <p className="mt-3 text-xl text-champagne">
          {formatPrice(product.price_cents, product.currency)}
        </p>
        <p className="mt-6 leading-relaxed text-white/60">{product.description}</p>

        {product.sizes?.length > 0 && (
          <div className="mt-8">
            <p className="mb-2 text-xs uppercase tracking-widest text-white/40">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  data-cursor="hover"
                  onClick={() => setSize(s)}
                  className={clsx(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    size === s
                      ? "border-aurora-pink bg-aurora-pink/20 text-white"
                      : "border-white/15 text-white/60 hover:border-white/40"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {product.colors?.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-xs uppercase tracking-widest text-white/40">Color</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  data-cursor="hover"
                  onClick={() => setColor(c)}
                  className={clsx(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    color === c
                      ? "border-aurora-violet bg-aurora-violet/20 text-white"
                      : "border-white/15 text-white/60 hover:border-white/40"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <MagneticButton className="mt-10 w-full justify-center" onClick={handleAdd} disabled={adding}>
          {adding ? "Adding…" : product.stock > 0 ? "Add to Bag" : "Out of Stock"}
        </MagneticButton>
      </div>
    </div>
  );
}
