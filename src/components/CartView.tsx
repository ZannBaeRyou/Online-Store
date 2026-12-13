"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { formatIDR } from "@/lib/money";

type CartItem = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  priceIdr: number;
  stock: number;
  image: string | null;
  qty: number;
};

type CartPayload = {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export default function CartView() {
  const router = useRouter();
  const [cart, setCart] = useState<CartPayload | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/login?next=/cart");
      return null;
    }
    return (await res.json()) as CartPayload;
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    loadCart()
      .then((data) => {
        if (!cancelled && data) setCart(data);
      })
      .catch(() => {
        if (!cancelled) setError("Failed to load cart.");
      });
    return () => {
      cancelled = true;
    };
  }, [loadCart]);

  async function updateQty(productId: string, qty: number) {
    setBusyId(productId);
    setError("");
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "Update failed.");
    const next = await loadCart();
    if (next) setCart(next);
    setBusyId(null);
  }

  if (!cart) {
    return <div className="h-64 animate-pulse rounded-[2rem] bg-black/5" />;
  }

  if (cart.items.length === 0) {
    return (
      <div className="rounded-[2.5rem] border border-black/10 bg-fog-card/85 px-8 py-20 text-center">
        <p className="text-xl font-medium text-obsidian">Your cart is empty.</p>
        <p className="mt-2 text-sm text-stone">Curate your desk setup from our hardware collection.</p>
        <Link
          href="/shop"
          className="mt-8 inline-block rounded-full bg-obsidian px-7 py-3 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold"
        >
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {error && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-5 rounded-[2rem] border border-black/10 bg-fog-card/90 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-charcoal">
                {item.image && (
                  <Image src={item.image} alt={item.name} fill className="object-contain p-3" sizes="96px" />
                )}
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.25em] text-gold">{item.brand}</div>
                <Link href={`/shop/${item.slug}`} className="mt-0.5 block text-base font-medium text-obsidian hover:text-gold">
                  {item.name}
                </Link>
                <div className="mt-1 text-sm text-stone">{formatIDR(item.priceIdr)}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center rounded-full border border-black/15 bg-ivory px-2 py-1">
                <button
                  type="button"
                  disabled={busyId === item.productId}
                  onClick={() => updateQty(item.productId, item.qty - 1)}
                  className="h-7 w-7 rounded-full text-sm hover:bg-black/5"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                <button
                  type="button"
                  disabled={busyId === item.productId || item.qty >= item.stock}
                  onClick={() => updateQty(item.productId, item.qty + 1)}
                  className="h-7 w-7 rounded-full text-sm hover:bg-black/5 disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={busyId === item.productId}
                onClick={() => updateQty(item.productId, 0)}
                className="text-xs uppercase tracking-widest text-stone hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <aside className="h-fit rounded-[2rem] bg-obsidian p-8 text-white lg:col-span-4">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Summary</p>
        <div className="mt-6 space-y-3 border-b border-white/10 pb-6 text-sm">
          <div className="flex justify-between text-white/70">
            <span>Subtotal</span>
            <span>{formatIDR(cart.subtotal)}</span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>Simulated flat shipping</span>
            <span>{formatIDR(cart.shipping)}</span>
          </div>
        </div>
        <div className="mt-6 flex items-baseline justify-between">
          <span className="text-sm text-white/70">Total</span>
          <span className="text-2xl font-medium text-white">{formatIDR(cart.total)}</span>
        </div>
        <Link
          href="/checkout"
          className="mt-8 block w-full rounded-full bg-ivory py-3.5 text-center text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold hover:text-white"
        >
          Proceed to checkout
        </Link>
        <p className="mt-4 text-center text-[11px] text-white/45">
          Portfolio demo · No real charge occurs.
        </p>
      </aside>
    </div>
  );
}
