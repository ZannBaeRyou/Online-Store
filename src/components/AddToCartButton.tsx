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
  const inFlightAdd = useRef<string | null>(null);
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

  const addParam = searchParams.get("add");

  useEffect(() => {
    if (stock <= 0 || addParam !== productId) return;
    if (inFlightAdd.current === productId) return;
    inFlightAdd.current = productId;

    (async () => {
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
        if (res.ok) {
          setStatus("added");
          setMessage("Added to cart.");
        } else {
          setStatus("error");
          setMessage(data.error ?? "Could not add item to cart.");
        }
      } catch {
        setStatus("error");
        setMessage("Network error. Please try again.");
      } finally {
        inFlightAdd.current = null;
        router.replace(`/shop/${slug}`, { scroll: false });
      }
    })();
  }, [addParam, productId, router, slug, stock]);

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
