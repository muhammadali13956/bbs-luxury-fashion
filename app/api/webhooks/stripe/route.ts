import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createServiceRoleClient } from "@/lib/supabase/server";

// Stripe webhooks need the raw body to verify the signature, so this
// route must not use the default JSON body parser.
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature or webhook secret" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Webhook signature verification failed: ${message}` }, { status: 400 });
  }

  const supabase = createServiceRoleClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      const userId = checkoutSession.metadata?.user_id;

      await supabase
        .from("orders")
        .update({
          status: "paid",
          stripe_payment_intent_id:
            typeof checkoutSession.payment_intent === "string"
              ? checkoutSession.payment_intent
              : checkoutSession.payment_intent?.id,
          shipping_address: checkoutSession.shipping_details ?? null,
          total_cents: checkoutSession.amount_total ?? undefined,
        })
        .eq("stripe_checkout_session_id", checkoutSession.id);

      if (userId) {
        await supabase.from("cart_items").delete().eq("user_id", userId);
      }
      break;
    }

    case "checkout.session.expired": {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      await supabase
        .from("orders")
        .update({ status: "cancelled" })
        .eq("stripe_checkout_session_id", checkoutSession.id);
      break;
    }

    default:
      // Unhandled event types are fine to ignore.
      break;
  }

  return NextResponse.json({ received: true });
}
