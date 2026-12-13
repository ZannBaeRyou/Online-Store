import { redirect } from "next/navigation";
import { Suspense } from "react";
import CheckoutForm from "@/components/CheckoutForm";
import PageTransition from "@/components/PageTransition";
import SiteFooter from "@/components/SiteFooter";
import { computeTotals } from "@/lib/cart";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

async function ProtectedCheckout() {
  const user = await requireUser("/checkout");
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <div className="rounded-[2rem] border border-black/10 bg-fog-card/85 p-10 text-center text-sm text-stone">
        Supabase database is not configured yet (.env.local missing).
      </div>
    );
  }

  const { data } = await supabase
    .from("cart_items")
    .select("qty, product:products(price_idr, active)")
    .eq("user_id", user.id);

  type Row = { qty: number; product: { price_idr: number; active: boolean } | { price_idr: number; active: boolean }[] | null };
  const items = ((data ?? []) as unknown as Row[])
    .map((r) => {
      const prod = Array.isArray(r.product) ? r.product[0] : r.product;
      return prod && prod.active ? { priceIdr: prod.price_idr, qty: r.qty } : null;
    })
    .filter((x): x is { priceIdr: number; qty: number } => x !== null);

  if (items.length === 0) redirect("/cart");

  const totals = computeTotals(items);
  return <CheckoutForm {...totals} />;
}

export default function CheckoutPage() {
  return (
    <PageTransition>
      <main className="fog-surface min-h-screen bg-ivory pb-24 pt-32">
        <div className="mx-auto max-w-6xl px-6 md:px-14">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Checkout</p>
          <h1 className="mt-2 mb-10 text-4xl font-medium tracking-tight text-obsidian">
            Shipping & review
          </h1>
          <Suspense fallback={<div className="h-72 rounded-[2rem] bg-black/5" />}>
            <ProtectedCheckout />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
