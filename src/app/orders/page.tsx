import Link from "next/link";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import SiteFooter from "@/components/SiteFooter";
import { formatIDR } from "@/lib/money";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

async function OrdersListBody() {
  const user = await requireUser("/orders");
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <p className="text-sm text-stone">Database not configured yet.</p>;
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total_idr, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!orders || orders.length === 0) {
    return (
      <div className="rounded-[2rem] border border-black/10 bg-fog-card/85 p-14 text-center">
        <p className="text-lg font-medium">No orders yet.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-obsidian px-6 py-3 text-xs uppercase tracking-widest text-white hover:bg-gold"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <Link
          key={o.id}
          href={`/orders/${o.id}`}
          className="flex items-center justify-between rounded-[2rem] border border-black/10 bg-fog-card/90 px-6 py-5 transition-colors hover:border-gold"
        >
          <div>
            <div className="font-mono text-xs text-stone">#{o.id.slice(0, 8)}</div>
            <div className="mt-1 text-sm font-medium text-obsidian">{formatIDR(o.total_idr)}</div>
          </div>
          <span className="rounded-full bg-obsidian px-4 py-1.5 text-[11px] uppercase tracking-widest text-gold">
            {o.status}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <PageTransition>
      <main className="fog-surface min-h-screen bg-ivory pb-24 pt-32">
        <div className="mx-auto max-w-4xl px-6 md:px-14">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Account</p>
          <h1 className="mt-2 mb-10 text-4xl font-medium tracking-tight text-obsidian">Your orders</h1>
          <Suspense fallback={<div className="h-48 rounded-[2rem] bg-black/5" />}>
            <OrdersListBody />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
