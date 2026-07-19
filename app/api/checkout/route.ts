import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { stripe } from "@/lib/stripe";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type OrderItemInsert = Database["public"]["Tables"]["order_items"]["Insert"];

interface CartRow {
  size: string | null;
  color: string | null;
  quantity: number;
  product: ProductRow;
}

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const supabase: any = createServiceRoleClient();

  const { data: cartRows, error } = await supabase
    .from("cart_items")
    .select("size, color, quantity, product:products(*)")
    .eq("user_id", session.user.id)
    .returns<CartRow[]>();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  if (!cartRows || cartRows.length === 0) {
    return NextResponse.json(
      { error: "Cart is empty" },
      { status: 400 }
    );
  }


  const lineItems = cartRows.map((row) => ({
    price_data: {
      currency: row.product.currency ?? "usd",

      product_data: {
        name: row.product.name,

        images:
          row.product.images?.length
            ? [row.product.images[0]]
            : undefined,

        metadata: {
          product_id: row.product.id,
          size: row.size ?? "",
          color: row.color ?? "",
        },
      },

      unit_amount: row.product.price_cents,
    },

    quantity: row.quantity,
  }));


  const origin = new URL(req.url).origin;


  const checkoutSession =
    await stripe.checkout.sessions.create({

      mode: "payment",

      payment_method_types: [
        "card",
      ],

      line_items: lineItems,

      customer_email:
        session.user.email ?? undefined,


      shipping_address_collection: {
        allowed_countries: [
          "US",
          "CA",
          "GB",
          "AU",
        ],
      },


      success_url:
        `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,


      cancel_url:
        `${origin}/cart`,


      metadata: {
        user_id: session.user.id,
      },
    });



  const subtotal = cartRows.reduce(
    (sum, row) =>
      sum +
      row.product.price_cents *
      row.quantity,

    0
  );



  const {
    data: order,
    error: orderError,

  } = await supabase
    .from("orders")
    .insert({

      user_id: session.user.id,

      stripe_checkout_session_id:
        checkoutSession.id,

      status: "pending",

      subtotal_cents:
        subtotal,

      total_cents:
        subtotal,
    })

    .select("id")

    .single();



  if (orderError) {

    return NextResponse.json(
      { error: orderError.message },
      { status: 500 }
    );

  }



  if (order) {

    const orderItems: OrderItemInsert[] =
      cartRows.map((row) => ({

        order_id:
          order.id,

        product_id:
          row.product.id,

        product_name:
          row.product.name,

        unit_price_cents:
          row.product.price_cents,

        size:
          row.size,

        color:
          row.color,

        quantity:
          row.quantity,

      }));


    const { error: itemsError } =
      await supabase
        .from("order_items")
        .insert(orderItems);



    if (itemsError) {

      return NextResponse.json(
        { error: itemsError.message },
        { status: 500 }
      );

    }

  }



  return NextResponse.json({
    url: checkoutSession.url,
  });
}