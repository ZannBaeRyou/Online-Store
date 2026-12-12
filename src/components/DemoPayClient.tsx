"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DemoPayClient({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function trigger(outcome: "paid" | "failed") {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/payments/demo/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, outcome }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Payment simulation failed.");
        setBusy(false);
        return;
      }
      router.push(`/orders/${orderId}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => trigger("paid")}
        className="w-full rounded-full bg-ivory py-4 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold hover:text-white disabled:opacity-50"
      >
        {busy ? "Processing..." : "Simulate successful payment"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => trigger("failed")}
        className="w-full rounded-full border border-white/15 py-3.5 text-xs uppercase tracking-[0.2em] text-white/70 transition-colors hover:border-red-400 hover:text-red-300 disabled:opacity-50"
      >
        Simulate failed payment
      </button>
      {error && <p className="pt-2 text-center text-xs text-red-400">{error}</p>}
    </div>
  );
}
