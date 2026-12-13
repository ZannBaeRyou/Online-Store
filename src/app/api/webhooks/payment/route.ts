import { NextResponse, type NextRequest } from "next/server";
import { invalidateCatalog } from "@/lib/catalog-cache";
import { demoProvider } from "@/lib/payments/demo";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function processPaymentWebhook(raw: unknown) {
  const body = (raw ?? {}) as Record<string, unknown>;
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const status = body.status === "paid" || body.status === "failed" ? body.status : null;
  const amount = typeof body.amount === "number" ? body.amount : Number(body.amount);
  const signature = typeof body.signature === "string" ? body.signature : "";

  if (!orderId || !status || !Number.isFinite(amount)) {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  const valid = demoProvider.verifyWebhook({ orderId, status, amount, signature });
  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Admin database client not configured" }, { status: 503 });
  }

  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, total_idr")
    .eq("id", orderId)
    .single();

  if (!order || order.total_idr !== amount) {
    return NextResponse.json({ error: "Order or amount mismatch" }, { status: 404 });
  }

  if (status === "paid") {
    // reserve_stock handles atomic deduction, replay idempotency, and one-time cart clearing
    const { data: reserved, error } = await admin.rpc("reserve_stock", { p_order: orderId });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!reserved) {
      return NextResponse.json({ error: "Order could not be fulfilled (stock or status)" }, { status: 409 });
    }
    invalidateCatalog();
    return NextResponse.json({ ok: true, status: "paid" });
  }

  await admin
    .from("orders")
    .update({ status: "failed" })
    .eq("id", orderId)
    .eq("status", "pending");

  return NextResponse.json({ ok: true, status: "failed" });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  return processPaymentWebhook(body);
}
