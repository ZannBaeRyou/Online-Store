"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatIDR } from "@/lib/money";

export default function CheckoutForm({
  subtotal,
  shipping,
  total,
}: {
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+62");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: { fullName, phone, street, city, postalCode },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Checkout failed.");
        setBusy(false);
        return;
      }
      router.push(data.redirectUrl);
    } catch {
      setError("Network error during checkout.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-5 rounded-[2.5rem] border border-black/10 bg-fog-card/90 p-8 lg:col-span-7">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Shipping details</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-widest text-stone">
            Full name
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm text-obsidian outline-none focus:border-gold"
            />
          </label>
          <label className="block text-xs uppercase tracking-widest text-stone">
            Phone
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm text-obsidian outline-none focus:border-gold"
            />
          </label>
        </div>

        <label className="block text-xs uppercase tracking-widest text-stone">
          Street address
          <textarea
            required
            rows={3}
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm text-obsidian outline-none focus:border-gold"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-widest text-stone">
            City
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm text-obsidian outline-none focus:border-gold"
            />
          </label>
          <label className="block text-xs uppercase tracking-widest text-stone">
            Postal code
            <input
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm text-obsidian outline-none focus:border-gold"
            />
          </label>
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
      </div>

      <aside className="h-fit rounded-[2.5rem] bg-obsidian p-8 text-white lg:col-span-5">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Order summary</p>
        <div className="mt-6 space-y-3 border-b border-white/10 pb-6 text-sm">
          <div className="flex justify-between text-white/70">
            <span>Subtotal</span>
            <span>{formatIDR(subtotal)}</span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>Simulated flat shipping</span>
            <span>{formatIDR(shipping)}</span>
          </div>
        </div>
        <div className="mt-6 flex items-baseline justify-between">
          <span className="text-sm text-white/70">Total</span>
          <span className="text-2xl font-medium">{formatIDR(total)}</span>
        </div>

        <button
          type="submit"
          disabled={busy || total <= 0}
          className="mt-8 w-full rounded-full bg-ivory py-4 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold hover:text-white disabled:opacity-50"
        >
          {busy ? "Creating order..." : "Continue to demo payment"}
        </button>
        <p className="mt-4 text-center text-[11px] text-white/45">
          Portfolio demo · Payment gateway deferred; simulated pay screen follows.
        </p>
      </aside>
    </form>
  );
}
