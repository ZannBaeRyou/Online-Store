"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

type Option = { slug: string; name: string };

const PRICE_RANGES = [
  { label: "All prices", min: "", max: "" },
  { label: "Under Rp 2M", min: "", max: "2000000" },
  { label: "Rp 2M – 4M", min: "2000000", max: "4000000" },
  { label: "Above Rp 4M", min: "4000000", max: "" },
];

export default function ShopFilters({
  brands,
  categories,
}: {
  brands: Option[];
  categories: Option[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeBrand = params.get("brand") ?? "";
  const activeCategory = params.get("category") ?? "";
  const activeMin = params.get("minPrice") ?? "";
  const activeMax = params.get("maxPrice") ?? "";
  const [query, setQuery] = useState(params.get("q") ?? "");

  function pushParams(updates: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/shop?${qs}` : "/shop", { scroll: false });
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ q: query.trim() });
  }

  return (
    <div className="space-y-6 rounded-[2rem] border border-black/10 bg-white/70 p-6 backdrop-blur-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gear, brand, or model..."
            className="w-full rounded-full border border-black/15 bg-ivory px-5 py-2.5 text-sm text-obsidian outline-none transition-colors placeholder:text-stone focus:border-gold"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-obsidian px-6 py-2.5 text-xs font-medium uppercase tracking-widest text-ivory transition-colors hover:bg-gold disabled:opacity-50"
          >
            Search
          </button>
        </form>

        {(activeBrand || activeCategory || activeMin || activeMax || params.get("q")) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              startTransition(() => router.push("/shop", { scroll: false }));
            }}
            className="text-xs uppercase tracking-widest text-stone underline-offset-4 hover:text-obsidian hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-[11px] uppercase tracking-[0.2em] text-stone">Category</span>
        <button
          type="button"
          onClick={() => pushParams({ category: "" })}
          className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
            !activeCategory ? "bg-obsidian text-ivory" : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => pushParams({ category: activeCategory === c.slug ? "" : c.slug })}
            className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
              activeCategory === c.slug
                ? "bg-obsidian text-ivory"
                : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-[11px] uppercase tracking-[0.2em] text-stone">Brand</span>
        <button
          type="button"
          onClick={() => pushParams({ brand: "" })}
          className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
            !activeBrand ? "bg-obsidian text-ivory" : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
          }`}
        >
          All
        </button>
        {brands.map((b) => (
          <button
            key={b.slug}
            type="button"
            onClick={() => pushParams({ brand: activeBrand === b.slug ? "" : b.slug })}
            className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
              activeBrand === b.slug
                ? "bg-obsidian text-ivory"
                : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-[11px] uppercase tracking-[0.2em] text-stone">Price</span>
        {PRICE_RANGES.map((r) => {
          const isActive = activeMin === r.min && activeMax === r.max;
          return (
            <button
              key={r.label}
              type="button"
              onClick={() => pushParams({ minPrice: r.min, maxPrice: r.max })}
              className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
                isActive ? "bg-gold text-white" : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
