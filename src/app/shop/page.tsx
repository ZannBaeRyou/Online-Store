import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import ProductCard from "@/components/ProductCard";
import ShopFilters from "@/components/ShopFilters";
import SmoothScroll from "@/components/SmoothScroll";
import { listBrands, listCategories, listProducts } from "@/lib/products";

type SearchParams = Promise<{
  brand?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  q?: string;
}>;

async function FilterBarSlot() {
  const [brands, categories] = await Promise.all([listBrands(), listCategories()]);
  return <ShopFilters brands={brands} categories={categories} />;
}

async function CatalogResults({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const products = await listProducts({
    brand: sp.brand,
    category: sp.category,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    q: sp.q,
  });

  if (products.length === 0) {
    return (
      <div className="rounded-[2rem] border border-black/10 bg-fog-card/80 px-6 py-20 text-center">
        <p className="text-lg font-medium text-obsidian">No hardware matches your filters.</p>
        <p className="mt-2 text-sm text-stone">Try clearing one of the brand, category, or price filters.</p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-xs uppercase tracking-[0.25em] text-stone">
        Showing {products.length} {products.length === 1 ? "piece" : "pieces"}
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </>
  );
}

export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageTransition>
      <SmoothScroll />

      <section className="bg-obsidian px-6 pb-20 pt-36 text-white md:px-14">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">Catalog</p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight md:text-6xl">
            Curated gaming hardware.
          </h1>
          <p className="mt-4 max-w-xl text-sm text-white/60">
            Select by brand, discipline, or budget. Every unit is studio-verified and priced in IDR.
          </p>
        </div>
      </section>

      <main className="fog-surface relative -mt-8 rounded-t-[2.5rem] bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto max-w-6xl space-y-10">
          <Suspense fallback={<div className="h-36 rounded-[2rem] bg-black/5" />}>
            <FilterBarSlot />
          </Suspense>

          <Suspense fallback={<div className="grid gap-6 md:grid-cols-3">{[1, 2, 3].map((n) => <div key={n} className="aspect-[4/5] rounded-[2rem] bg-black/10" />)}</div>}>
            <CatalogResults searchParams={searchParams} />
          </Suspense>
        </div>
      </main>

      <footer className="bg-obsidian px-6 py-10 text-center text-xs text-white/45 md:px-14">
        FZN is a portfolio demo — not a real store. Payments are simulated.
      </footer>
    </PageTransition>
  );
}
