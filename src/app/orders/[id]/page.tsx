import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import SiteFooter from "@/components/SiteFooter";
import { formatIDR } from "@/lib/money";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

async function OrderDetailBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, subtotal_idr, shipping_idr, total_idr, shipping_address, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select("id, qty, unit_price_idr, product:products(name, slug)")
    .eq("order_id", order.id);

  type ItemRow = {
    id: string;
    qty: number;
    unit_price_idr: number;
    product: { name: string; slug: string } | { name: string; slug: string }[] | null;
  };
  const rows = (items ?? []) as unknown as ItemRow[];

  return (
    <div className="rounded-[2.5rem] border border-black/10 bg-fog-card/90 p-8 md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Order status</p>
          <h1 className="mt-2 font-mono text-2xl font-medium text-obsidian">#{order.id.slice(0, 8)}</h1>
        </div>
        <span className="rounded-full bg-obsidian px-5 py-2 text-xs uppercase tracking-widest text-gold">
          {order.status}
        </span>
      </div>

      <div className="mt-8 divide-y divide-black/10">
        {rows.map((r) => {
          const prod = Array.isArray(r.product) ? r.product[0] : r.product;
          return (
            <div key={r.id} className="flex items-center justify-between py-4 text-sm">
              <div>
                <p className="font-medium text-obsidian">{prod?.name ?? "Item"}</p>
                <p className="text-xs text-stone">Qty {r.qty}</p>
              </div>
              <p className="font-medium text-obsidian">{formatIDR(r.unit_price_idr * r.qty)}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 space-y-2 border-t border-black/10 pt-6 text-sm">
        <div className="flex justify-between text-stone">
          <span>Subtotal</span>
          <span>{formatIDR(order.subtotal_idr)}</span>
        </div>
        <div className="flex justify-between text-stone">
          <span>Shipping</span>
          <span>{formatIDR(order.shipping_idr)}</span>
        </div>
        <div className="flex justify-between pt-2 text-lg font-medium text-obsidian">
          <span>Total</span>
          <span>{formatIDR(order.total_idr)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {order.status === "pending" && (
          <Link
            href={`/pay/demo/${order.id}`}
            className="rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-widest text-white"
          >
            Complete demo payment
          </Link>
        )}
        <Link
          href="/shop"
          className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white hover:bg-gold"
        >
          Back to shop
        </Link>
      </div>
    </div>
  );
}

export default function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PageTransition>
      <main className="fog-surface min-h-screen bg-ivory pb-24 pt-32">
        <div className="mx-auto max-w-3xl px-6 md:px-14">
          <Suspense fallback={<div className="h-80 rounded-[2.5rem] bg-black/5" />}>
            <OrderDetailBody params={params} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
