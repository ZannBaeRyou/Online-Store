import { NextResponse, type NextRequest } from "next/server";
import { demoProvider } from "@/lib/payments/demo";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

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

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  // Atomic transactional order creation from DB cart_items & live product prices
  const { data, error } = await admin.rpc("create_order_from_cart", {
    p_user: user.id,
    p_address: address,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.order_id) {
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }

  const payment = await demoProvider.createPayment({
    id: row.order_id,
    totalIdr: row.total_idr,
  });
  return NextResponse.json({ orderId: row.order_id, redirectUrl: payment.redirectUrl });
}
