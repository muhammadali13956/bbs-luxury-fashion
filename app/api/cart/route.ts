import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { CartLine } from "@/types";

type CartItemRow = {
  id: string;
  quantity: number;
  color: string | null;
};

async function loadCartLines(userId: string): Promise<CartLine[]> {
  const supabase = createServiceRoleClient();

  const { data, error } = await supabase
    .from("cart_items")
    .select("size, color, quantity, product:products(*)")
    .eq("user_id", userId);

  if (error) throw error;

  return (data ?? [])
    .filter((row: any) => row.product)
    .map((row: any) => ({
      product: row.product,
      size: row.size,
      color: row.color,
      quantity: row.quantity,
    }));
}

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const items = await loadCartLines(session.user.id);

  return NextResponse.json({ items });
}


const bodySchema = z.object({
  productId: z.string().uuid(),
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(20).default(1),
});


export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const parsed = bodySchema.safeParse(await req.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    productId,
    size = null,
    color = null,
    quantity,
  } = parsed.data;

  const supabase = createServiceRoleClient();


  const bySize =
    size === null
      ? await supabase
          .from("cart_items")
          .select("id, quantity, color")
          .eq("user_id", session.user.id)
          .eq("product_id", productId)
          .is("size", null)
      : await supabase
          .from("cart_items")
          .select("id, quantity, color")
          .eq("user_id", session.user.id)
          .eq("product_id", productId)
          .eq("size", size);


  const rows = (bySize.data ?? []) as CartItemRow[];

  const existing = rows.find((row) =>
    color === null
      ? row.color === null
      : row.color === color
  );


  if (existing) {
    await supabase
      .from("cart_items")
      .update({
        quantity: existing.quantity + quantity,
      })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("cart_items")
      .insert({
        user_id: session.user.id,
        product_id: productId,
        size,
        color,
        quantity,
      });
  }


  const items = await loadCartLines(session.user.id);

  return NextResponse.json({ items });
}



const mutateSchema = z.object({
  productId: z.string().uuid(),
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(20).optional(),
});


async function findMatchingCartItemIds(
  supabase: ReturnType<typeof createServiceRoleClient>,
  userId: string,
  productId: string,
  size: string | null,
  color: string | null
): Promise<string[]> {


  const bySize =
    size === null
      ? await supabase
          .from("cart_items")
          .select("id, color")
          .eq("user_id", userId)
          .eq("product_id", productId)
          .is("size", null)
      : await supabase
          .from("cart_items")
          .select("id, color")
          .eq("user_id", userId)
          .eq("product_id", productId)
          .eq("size", size);


  const rows = (bySize.data ?? []) as {
    id: string;
    color: string | null;
  }[];


  return rows
    .filter((row) =>
      color === null
        ? row.color === null
        : row.color === color
    )
    .map((row) => row.id);
}



export async function PATCH(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }


  const parsed = mutateSchema.safeParse(await req.json());


  if (!parsed.success || parsed.data.quantity === undefined) {
    return NextResponse.json(
      { error: "quantity is required" },
      { status: 400 }
    );
  }


  const {
    productId,
    size = null,
    color = null,
    quantity,
  } = parsed.data;


  const supabase = createServiceRoleClient();


  const ids = await findMatchingCartItemIds(
    supabase,
    session.user.id,
    productId,
    size,
    color
  );


  if (ids.length > 0) {
    await supabase
      .from("cart_items")
      .update({ quantity })
      .in("id", ids);
  }


  const items = await loadCartLines(session.user.id);

  return NextResponse.json({ items });
}




export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }


  const parsed = mutateSchema.safeParse(await req.json());


  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }


  const {
    productId,
    size = null,
    color = null,
  } = parsed.data;


  const supabase = createServiceRoleClient();


  const ids = await findMatchingCartItemIds(
    supabase,
    session.user.id,
    productId,
    size,
    color
  );


  if (ids.length > 0) {
    await supabase
      .from("cart_items")
      .delete()
      .in("id", ids);
  }


  const items = await loadCartLines(session.user.id);

  return NextResponse.json({ items });
}
