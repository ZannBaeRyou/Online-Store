import { NextResponse, type NextRequest } from "next/server";
import { computeTotals, validateCartQty } from "@/lib/cart";
import { demoProvider } from "@/lib/payments/demo";
import { createSupabaseServerClient, getUser } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const rawAddr = (body.address ?? {}) as Record<string, unknown>;
  const address = {
    fullName: typeof rawAddr.fullName === "string" ? rawAddr.fullName.trim() : "",
    phone: typeof rawAddr.phone === "string" ? rawAddr.phone.trim() : "",
    street: typeof rawAddr.street === "string" ? rawAddr.street.trim() : "",
    city: typeof rawAddr.city === "string" ? rawAddr.city.trim() : "",
    postalCode: typeof rawAddr.postalCode === "string" ? rawAddr.postalCode.trim() : "",
  };

  if (!address.fullName || !address.phone || !address.street || !address.city) {
    return NextResponse.json(
      { error: "Full name, phone, street address, and city are required." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { data: cartRows, error: cartErr } = await supabase
    .from("cart_items")
    .select("qty, product:products(id, name, price_idr, stock, active)")
    .eq("user_id", user.id);

  if (cartErr) {
    return NextResponse.json({ error: cartErr.message }, { status: 500 });
  }

  type CartJoin = {
    qty: number;
    product: {
      id: string;
      name: string;
      price_idr: number;
      stock: number;
      active: boolean;
    } | null;
  };

  const rows = ((cartRows ?? []) as unknown as CartJoin[]).filter((r) => r.product && r.product.active);
  if (rows.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  for (const r of rows) {
    const check = validateCartQty(r.qty, r.product!.stock);
    if (!check.ok) {
      return NextResponse.json({ error: `${r.product!.name}: ${check.error}` }, { status: 400 });
    }
  }

  // Always compute prices on the server from DB rows, never trust client totals.
  const totals = computeTotals(
    rows.map((r) => ({ priceIdr: r.product!.price_idr, qty: r.qty })),
  );

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      subtotal_idr: totals.subtotal,
      shipping_idr: totals.shipping,
      total_idr: totals.total,
      shipping_address: address,
    })
    .select("id, total_idr")
    .single();

  if (orderErr || !order) {
    return NextResponse.json({ error: orderErr?.message ?? "Failed to create order" }, { status: 500 });
  }

  const itemPayload = rows.map((r) => ({
    order_id: order.id,
    product_id: r.product!.id,
    qty: r.qty,
    unit_price_idr: r.product!.price_idr,
  }));

  const { error: itemsErr } = await supabase.from("order_items").insert(itemPayload);
  if (itemsErr) {
    return NextResponse.json({ error: itemsErr.message }, { status: 500 });
  }

  const payment = await demoProvider.createPayment({ id: order.id, totalIdr: order.total_idr });
  return NextResponse.json({ orderId: order.id, redirectUrl: payment.redirectUrl });
}
