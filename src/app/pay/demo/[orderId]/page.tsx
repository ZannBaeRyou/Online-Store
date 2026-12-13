import { notFound } from "next/navigation";
import { Suspense } from "react";
import DemoPayClient from "@/components/DemoPayClient";
import PageTransition from "@/components/PageTransition";
import { formatIDR } from "@/lib/money";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

async function DemoPayBody({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const user = await requireUser(`/pay/demo/${orderId}`);
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, total_idr")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (!order) notFound();

  return (
    <div className="mx-auto w-full max-w-md rounded-[2.5rem] border border-white/10 bg-charcoal p-8 text-white shadow-2xl md:p-10">
      <span className="inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-gold">
        Portfolio Demo · Simulated Payment
      </span>
      <h1 className="mt-5 text-3xl font-medium tracking-tight">Demo payment</h1>
      <p className="mt-2 text-xs text-white/55">
        Order <span className="font-mono text-white/80">{order.id.slice(0, 8)}</span> · Status:{" "}
        <span className="uppercase text-gold">{order.status}</span>
      </p>

      <div className="my-8 border-y border-white/10 py-6">
        <div className="text-xs uppercase tracking-widest text-white/50">Amount due</div>
        <div className="mt-1 text-3xl font-medium">{formatIDR(order.total_idr)}</div>
      </div>

      <DemoPayClient orderId={order.id} />
    </div>
  );
}

export default function DemoPayPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <PageTransition>
      <main className="flex min-h-screen items-center justify-center bg-obsidian px-6 pb-16 pt-32">
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-[2.5rem] bg-charcoal" />}>
          <DemoPayBody params={params} />
        </Suspense>
      </main>
    </PageTransition>
  );
}
