"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AddToCartButton({
  productId,
  slug,
  stock,
}: {
  productId: string;
  slug: string;
  stock: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoTriggered = useRef(false);
  const [status, setStatus] = useState<"idle" | "loading" | "added" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submitAdd() {
    if (stock <= 0) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty: 1 }),
      });

      if (res.status === 401) {
        const nextUrl = `/shop/${slug}?add=${encodeURIComponent(productId)}`;
        router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not add item to cart.");
        return;
      }

      setStatus("added");
      setMessage("Added to cart.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  useEffect(() => {
    if (autoTriggered.current || stock <= 0) return;
    if (searchParams.get("add") !== productId) return;
    autoTriggered.current = true;
    router.replace(`/shop/${slug}`, { scroll: false });
    let cancelled = false;
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty: 1 }),
    })
      .then(async (res) => {
        if (cancelled) return;
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setStatus("added");
          setMessage("Added to cart.");
        } else if (res.status !== 401) {
          setStatus("error");
          setMessage(data.error ?? "Could not add item to cart.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
          setMessage("Network error. Please try again.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [productId, router, searchParams, slug, stock]);

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={stock <= 0 || status === "loading"}
        onClick={submitAdd}
        className="w-full rounded-full bg-obsidian px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-stone/40"
      >
        {stock <= 0
          ? "Out of stock"
          : status === "loading"
            ? "Adding..."
            : status === "added"
              ? "Added to cart ✓"
              : "Add to cart"}
      </button>
      {message && (
        <p className={`text-xs ${status === "error" ? "text-red-700" : "text-gold-hover"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
