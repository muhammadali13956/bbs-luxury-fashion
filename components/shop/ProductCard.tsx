import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/product/${product.slug}`} data-cursor="hover">
      <GlassCard className="group h-full overflow-hidden p-4 transition-transform duration-500 hover:-translate-y-1.5">
        <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br from-white/10 to-white/0">
          {product.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display italic text-white/20">
              BBS
            </div>
          )}
          {product.is_featured && (
            <span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1 text-[0.6rem] uppercase tracking-widest text-champagne backdrop-blur">
              Featured
            </span>
          )}
        </div>
        <h3 className="font-display text-lg text-white/90">{product.name}</h3>
        <p className="mt-1 text-sm text-white/50">{formatPrice(product.price_cents, product.currency)}</p>
      </GlassCard>
    </Link>
  );
}
