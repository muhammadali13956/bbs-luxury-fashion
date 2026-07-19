import { notFound } from "next/navigation";
import StoreChrome from "@/components/layout/StoreChrome";
import ProductDetail from "@/components/shop/ProductDetail";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", params.slug)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  return (
    <StoreChrome>
      <ProductDetail product={product as Product} />
    </StoreChrome>
  );
}
