import Link from "next/link";
import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/cursor/MagneticButton";
import { stripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/utils";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  let amount: number | null = null;
  let paid = false;

  if (searchParams.session_id) {
    try {
      const checkoutSession = await stripe.checkout.sessions.retrieve(searchParams.session_id);
      amount = checkoutSession.amount_total;
      paid = checkoutSession.payment_status === "paid";
    } catch {
      paid = false;
    }
  }

  return (
    <StoreChrome>
      <div className="mx-auto max-w-md py-16 text-center">
        <GlassCard strong className="p-10">
          <h1 className="font-display text-3xl italic text-gradient-aurora">
            {paid ? "You're in." : "Almost there"}
          </h1>
          <p className="mt-4 text-white/60">
            {paid
              ? `Payment confirmed${amount ? ` for ${formatPrice(amount)}` : ""}. A confirmation is on its way.`
              : "We couldn't confirm this payment yet — check your email or contact support."}
          </p>
          <Link href="/shop">
            <MagneticButton className="mt-8 w-full justify-center">Continue Shopping</MagneticButton>
          </Link>
        </GlassCard>
      </div>
    </StoreChrome>
  );
}
