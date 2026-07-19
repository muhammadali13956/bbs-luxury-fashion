import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { CartLine } from "@/types";

type CartRow = {
  id: string;
  quantity: number;
  color: string | null;
};


async function loadCartLines(userId: string): Promise<CartLine[]> {
  const supabase: any = createServiceRoleClient();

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

  return NextResponse.json({
    items: await loadCartLines(session.user.id),
  });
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


  const supabase: any = createServiceRoleClient();



  const { data } = await supabase
    .from("cart_items")
    .select("id, quantity, color")
    .eq("user_id", session.user.id)
    .eq("product_id", productId);



  const rows: CartRow[] = data ?? [];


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



  return NextResponse.json({
    items: await loadCartLines(session.user.id),
  });

}




const mutateSchema = z.object({
  productId: z.string().uuid(),
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(20).optional(),
});



async function findIds(
  userId: string,
  productId: string,
  color: string | null
) {

  const supabase: any = createServiceRoleClient();


  const { data } = await supabase
    .from("cart_items")
    .select("id,color")
    .eq("user_id", userId)
    .eq("product_id", productId);


  return (data ?? [])
    .filter((row: any) =>
      color === null
        ? row.color === null
        : row.color === color
    )
    .map((row: any) => row.id);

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
      { error: "quantity required" },
      { status:400 }
    );
  }


  const ids = await findIds(
    session.user.id,
    parsed.data.productId,
    parsed.data.color ?? null
  );


  const supabase:any = createServiceRoleClient();


  if(ids.length){
    await supabase
      .from("cart_items")
      .update({
        quantity: parsed.data.quantity
      })
      .in("id", ids);
  }


  return NextResponse.json({
    items: await loadCartLines(session.user.id),
  });

}





export async function DELETE(req: Request) {

  const session = await auth();


  if (!session?.user) {
    return NextResponse.json(
      { error:"Unauthorized"},
      {status:401}
    );
  }



  const parsed = mutateSchema.safeParse(await req.json());


  if(!parsed.success){
    return NextResponse.json(
      {error:parsed.error.flatten()},
      {status:400}
    );
  }



  const ids = await findIds(
    session.user.id,
    parsed.data.productId,
    parsed.data.color ?? null
  );



  const supabase:any = createServiceRoleClient();



  if(ids.length){

    await supabase
      .from("cart_items")
      .delete()
      .in("id",ids);

  }



  return NextResponse.json({
    items: await loadCartLines(session.user.id),
  });

}