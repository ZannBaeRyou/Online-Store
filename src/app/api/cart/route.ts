import { NextResponse, type NextRequest } from "next/server";
import { computeTotals, validateCartQty } from "@/lib/cart";
import { createSupabaseServerClient, getUser } from "@/lib/supabase/server";

export async function GET() {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ items: [], subtotal: 0, shipping: 0, total: 0 });
  }

  const { data, error } = await supabase
    .from("cart_items")
    .select("id, qty, product:products(id, slug, name, price_idr, stock, images, brand:brands(name))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  type Row = {
    id: string;
    qty: number;
    product: {
      id: string;
      slug: string;
      name: string;
      price_idr: number;
      stock: number;
      images: string[];
      brand: { name: string } | { name: string }[] | null;
    } | null;
  };

  const rows = ((data ?? []) as unknown as Row[]).filter((r) => r.product !== null);
  const items = rows.map((r) => {
    const p = r.product!;
    const brandName = Array.isArray(p.brand) ? p.brand[0]?.name ?? "" : p.brand?.name ?? "";
    return {
      id: r.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      brand: brandName,
      priceIdr: p.price_idr,
      stock: p.stock,
      image: p.images[0] ?? null,
      qty: r.qty,
    };
  });

  const totals = computeTotals(items.map((i) => ({ priceIdr: i.priceIdr, qty: i.qty })));
  return NextResponse.json({ items, ...totals });
}

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const productId = typeof body.productId === "string" ? body.productId : "";
  const qty = Number(body.qty ?? 1);
  if (!productId) {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { data: product } = await supabase
    .from("products")
    .select("id, stock, active")
    .eq("id", productId)
    .single();

  if (!product || !product.active) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { data: existing } = await supabase
    .from("cart_items")
    .select("id, qty")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  const nextQty = (existing?.qty ?? 0) + qty;
  const check = validateCartQty(nextQty, product.stock);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  if (existing) {
    const { error } = await supabase
      .from("cart_items")
      .update({ qty: nextQty })
      .eq("id", existing.id)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    const { error } = await supabase
      .from("cart_items")
      .insert({ user_id: user.id, product_id: productId, qty });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, qty: nextQty });
}

export async function PATCH(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const productId = typeof body.productId === "string" ? body.productId : "";
  const qty = Number(body.qty);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  if (qty === 0) {
    await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId);
    return NextResponse.json({ ok: true });
  }

  const { data: product } = await supabase.from("products").select("stock").eq("id", productId).single();
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const check = validateCartQty(qty, product.stock);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const { error } = await supabase
    .from("cart_items")
    .update({ qty })
    .eq("user_id", user.id)
    .eq("product_id", productId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, qty });
}

export async function DELETE(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const productId = new URL(request.url).searchParams.get("productId") ?? "";
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId);
  return NextResponse.json({ ok: true });
}
