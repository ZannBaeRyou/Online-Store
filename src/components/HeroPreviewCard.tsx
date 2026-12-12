"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatIDR } from "@/lib/money";
import type { Product } from "@/lib/catalog-data";

export default function HeroPreviewCard({ items }: { items: Product[] }) {
  const [idx, setIdx] = useState(0);
  if (items.length === 0) return null;
  const item = items[idx % items.length];

  const prev = () => setIdx((i) => (i - 1 + items.length) % items.length);
  const next = () => setIdx((i) => (i + 1) % items.length);

  return (
    <div className="w-full max-w-xs rounded-3xl border border-white/12 bg-charcoal/85 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#2a2a2a,#101010)]">
          {item.images[0] && (
            <Image
              src={item.images[0]}
              alt={item.name}
              fill
              className="object-contain p-2"
              sizes="80px"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-[0.25em] text-gold">{item.brand}</div>
          <Link href={`/shop/${item.slug}`} className="mt-0.5 block truncate text-sm font-medium hover:text-gold">
            {item.name}
          </Link>
          <div className="mt-1 text-xs text-white/60">{formatIDR(item.priceIdr)}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
        <Link
          href={`/shop/${item.slug}`}
          className="text-xs uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-gold"
        >
          Inspect →
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous featured item"
            onClick={prev}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-xs text-white/80 transition-colors hover:border-gold hover:text-gold"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next featured item"
            onClick={next}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-xs text-white/80 transition-colors hover:border-gold hover:text-gold"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
