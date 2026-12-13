import { Suspense } from "react";
import CartView from "@/components/CartView";
import PageTransition from "@/components/PageTransition";
import SiteFooter from "@/components/SiteFooter";
import { requireUser } from "@/lib/supabase/server";

async function ProtectedCart() {
  await requireUser("/cart");
  return <CartView />;
}

export default function CartPage() {
  return (
    <PageTransition>
      <main className="fog-surface min-h-screen bg-ivory pb-24 pt-32">
        <div className="mx-auto max-w-6xl px-6 md:px-14">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Bag</p>
          <h1 className="mt-2 mb-10 text-4xl font-medium tracking-tight text-obsidian">Your cart</h1>
          <Suspense fallback={<div className="h-64 rounded-[2rem] bg-black/5" />}>
            <ProtectedCart />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </PageTransition>
  );
}
