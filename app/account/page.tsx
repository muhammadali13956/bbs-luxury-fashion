import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import { auth } from "@/auth";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";

export default async function AccountPage() {
  const session = await auth();
  const supabase = createServiceRoleClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", session!.user.id)
    .order("created_at", { ascending: false });

  return (
    <StoreChrome>
      <h1 className="mb-8 font-display text-4xl italic text-white">Account</h1>

      <GlassCard className="mb-10 p-6">
        <p className="text-white/80">{session?.user?.name}</p>
        <p className="text-sm text-white/40">{session?.user?.email}</p>
      </GlassCard>

      <h2 className="mb-4 text-sm uppercase tracking-widest text-white/40">Order History</h2>
      <div className="space-y-4">
        {(orders ?? []).length === 0 && <p className="text-white/40">No orders yet.</p>}
        {(orders ?? []).map((order: any) => (
          <GlassCard key={order.id} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80">Order #{order.id.slice(0, 8)}</p>
                <p className="text-xs text-white/40">
                  {new Date(order.created_at).toLocaleDateString()} · {order.status}
                </p>
              </div>
              <p className="text-champagne">{formatPrice(order.total_cents, order.currency)}</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </StoreChrome>
  );
}
