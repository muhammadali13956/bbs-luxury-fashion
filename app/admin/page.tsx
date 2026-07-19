import Link from "next/link";
import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";

export default async function AdminHome() {
  const supabase = createServiceRoleClient();

  const [{ count: productCount }, { count: orderCount }, { data: recentOrders }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "paid"),
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const revenue = (recentOrders ?? [])
    .filter((o: any) => o.status === "paid")
    .reduce((sum: number, o: any) => sum + o.total_cents, 0);

  return (
    <StoreChrome>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-4xl italic text-white">Admin</h1>
        <Link href="/admin/products/new" data-cursor="hover" className="text-sm text-champagne">
          + New Product
        </Link>
      </div>

      <div className="mb-10 grid gap-5 sm:grid-cols-3">
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-widest text-white/40">Products</p>
          <p className="mt-2 font-display text-3xl text-white">{productCount ?? 0}</p>
        </GlassCard>
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-widest text-white/40">Paid Orders</p>
          <p className="mt-2 font-display text-3xl text-white">{orderCount ?? 0}</p>
        </GlassCard>
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-widest text-white/40">Recent Revenue</p>
          <p className="mt-2 font-display text-3xl text-champagne">{formatPrice(revenue)}</p>
        </GlassCard>
      </div>

      <Link href="/admin/products" data-cursor="hover" className="text-sm text-white/60 underline">
        Manage products →
      </Link>
    </StoreChrome>
  );
}
