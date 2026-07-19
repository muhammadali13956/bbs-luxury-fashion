import Link from "next/link";
import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductsPage() {
  const supabase = createServiceRoleClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <StoreChrome>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-4xl italic text-white">Products</h1>
        <Link href="/admin/products/new" data-cursor="hover" className="text-sm text-champagne">
          + New Product
        </Link>
      </div>

      <div className="space-y-3">
        {(products ?? []).map((p: any) => (
          <GlassCard key={p.id} className="flex items-center justify-between p-4">
            <div>
              <p className="text-white/90">{p.name}</p>
              <p className="text-xs text-white/40">
                {p.slug} · stock {p.stock} · {p.is_active ? "active" : "hidden"}
              </p>
            </div>
            <p className="text-champagne">{formatPrice(p.price_cents, p.currency)}</p>
          </GlassCard>
        ))}
      </div>
    </StoreChrome>
  );
}
