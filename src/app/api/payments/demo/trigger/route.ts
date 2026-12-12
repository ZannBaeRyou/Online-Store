import { NextResponse, type NextRequest } from "next/server";
import { processPaymentWebhook } from "@/app/api/webhooks/payment/route";
import { demoProvider } from "@/lib/payments/demo";
import { createSupabaseServerClient, getUser } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const outcome = body.outcome === "paid" || body.outcome === "failed" ? body.outcome : null;

  if (!orderId || !outcome) {
    return NextResponse.json({ error: "orderId and outcome (paid|failed) required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, total_idr")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const signature = demoProvider.signWebhook({
    orderId: order.id,
    status: outcome,
    amount: order.total_idr,
  });

  return processPaymentWebhook({
    orderId: order.id,
    status: outcome,
    amount: order.total_idr,
    signature,
  });
}
