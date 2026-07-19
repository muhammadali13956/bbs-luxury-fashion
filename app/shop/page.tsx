import StoreChrome from "@/components/layout/StoreChrome";
import ProductGrid from "@/components/shop/ProductGrid";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types";

export const revalidate = 30;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const supabase = createClient();

  let query = supabase.from("products").select("*, categories!inner(slug)").eq("is_active", true);
  if (searchParams.category) {
    query = query.eq("categories.slug", searchParams.category);
  }

  const { data: products } = await query.order("created_at", { ascending: false });

  return (
    <StoreChrome>
      <section className="mb-16 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.5em] text-white/40">
          New Season
        </p>
        <h1 className="mt-4 font-display text-5xl italic text-gradient-aurora md:text-6xl">
          Worn like light.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-white/60">
          Liquid silhouettes, glass-clean finishes, made for girls who move
          through the world like they already own it.
        </p>
      </section>

      <ProductGrid products={(products as Product[]) ?? []} />
    </StoreChrome>
  );
}
