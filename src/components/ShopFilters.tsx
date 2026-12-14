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

function FilterPillGroup({
  label,
  options,
  activeValue,
  onSelect,
}: {
  label: string;
  options: Option[];
  activeValue: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start">
      <span className="w-24 shrink-0 pt-1.5 text-[11px] uppercase tracking-[0.22em] text-stone">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSelect("")}
          className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
            !activeValue ? "bg-obsidian text-white" : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
          }`}
        >
          All
        </button>
        {options.map((opt) => (
          <button
            key={opt.slug}
            type="button"
            onClick={() => onSelect(activeValue === opt.slug ? "" : opt.slug)}
            className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
              activeValue === opt.slug
                ? "bg-obsidian text-white"
                : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
            }`}
          >
            {opt.name}
          </button>
        ))}
      </div>
    </div>
  );
}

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
  const activeQuery = params.get("q") ?? "";

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(activeQuery);

  const activeCount =
    (activeCategory ? 1 : 0) +
    (activeBrand ? 1 : 0) +
    (activeMin || activeMax ? 1 : 0);

  const hasAnyFilter = activeCount > 0 || Boolean(activeQuery);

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
    <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-4 backdrop-blur-sm md:p-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <form onSubmit={handleSearchSubmit} className="flex min-w-[200px] flex-1 gap-2">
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
            className="rounded-full bg-obsidian px-6 py-2.5 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold disabled:opacity-50"
          >
            Search
          </button>
        </form>

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-widest transition-colors ${
            open
              ? "border-obsidian bg-obsidian text-white"
              : "border-black/15 bg-ivory text-obsidian hover:border-gold"
          }`}
        >
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] text-white">
              {activeCount}
            </span>
          )}
          <span className="text-[10px] opacity-70">{open ? "▴" : "▾"}</span>
        </button>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              startTransition(() => router.push("/shop", { scroll: false }));
            }}
            className="px-2 text-xs uppercase tracking-widest text-stone underline-offset-4 hover:text-obsidian hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-4 divide-y divide-black/10 border-t border-black/10 pt-5">
            <FilterPillGroup
              label="Category"
              options={categories}
              activeValue={activeCategory}
              onSelect={(v) => pushParams({ category: v })}
            />
            <FilterPillGroup
              label="Brand"
              options={brands}
              activeValue={activeBrand}
              onSelect={(v) => pushParams({ brand: v })}
            />
            <div className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              <span className="w-24 shrink-0 text-[11px] uppercase tracking-[0.22em] text-stone">
                Price
              </span>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGES.map((r) => {
                  const isActive = activeMin === r.min && activeMax === r.max;
                  return (
                    <button
                      key={r.label}
                      type="button"
                      onClick={() => pushParams({ minPrice: r.min, maxPrice: r.max })}
                      className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
                        isActive
                          ? "bg-gold text-white"
                          : "border border-black/10 bg-ivory text-obsidian hover:border-gold"
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
