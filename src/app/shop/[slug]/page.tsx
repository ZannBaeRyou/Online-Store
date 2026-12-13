import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import AddToCartButton from "@/components/AddToCartButton";
import PageTransition from "@/components/PageTransition";
import ProductCard from "@/components/ProductCard";
import SmoothScroll from "@/components/SmoothScroll";
import { formatIDR } from "@/lib/money";
import { getProduct, listProducts } from "@/lib/products";

async function ProductDetailBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = (await listProducts({ category: product.categorySlug }))
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-6 md:px-14">
      <div className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-stone">
        <Link href="/shop" className="hover:text-obsidian">
          Shop
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-obsidian">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-obsidian">{product.name}</span>
      </div>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[2.5rem] bg-[radial-gradient(ellipse_at_50%_35%,#363636_0%,#101010_75%)]">
              {product.images[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  priority
                  className="object-contain p-10 md:p-14"
                  sizes="(min-width:1024px) 55vw, 100vw"
                />
              ) : (
                <span className="text-xs uppercase tracking-[0.3em] text-white/30">Studio view</span>
              )}
            </div>
          </ViewTransition>
        </div>

        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.3em] text-gold">{product.brand}</span>
              <span className="rounded-full border border-black/15 px-3 py-1 text-[11px] uppercase tracking-widest text-obsidian">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-medium tracking-tight text-obsidian md:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base text-stone">{product.tagline}</p>

            <div className="mt-8 border-y border-black/10 py-6">
              <div className="text-xs uppercase tracking-[0.2em] text-stone">Price</div>
              <div className="mt-1 text-3xl font-medium text-obsidian">{formatIDR(product.priceIdr)}</div>
              <p className="mt-2 text-xs text-stone">Portfolio demo price · Flat simulated shipping Rp 25.000</p>
            </div>

            <div className="mt-8">
              <h2 className="mb-4 text-xs uppercase tracking-[0.25em] text-stone">Specifications</h2>
              <dl className="divide-y divide-black/10 text-sm">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-3">
                    <dt className="text-stone">{k}</dt>
                    <dd className="text-right font-medium text-obsidian">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-10">
            <Suspense fallback={<div className="h-14 rounded-full bg-black/10" />}>
              <AddToCartButton productId={product.id} slug={product.slug} stock={product.stock} />
            </Suspense>
            <p className="mt-3 text-center text-xs text-stone">
              Sign in with Google, Facebook, or Phone OTP required to add items.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 border-t border-black/10 pt-14">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-2xl font-medium text-obsidian">More in {product.category}</h2>
            <Link href={`/shop?category=${product.categorySlug}`} className="text-sm text-stone hover:text-gold">
              View all →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PageTransition>
      <SmoothScroll />
      <main className="fog-surface min-h-screen bg-ivory pb-24 pt-28 md:pt-32">
        <Suspense fallback={<div className="mx-auto h-[600px] max-w-6xl animate-pulse rounded-[2.5rem] bg-black/5 px-6" />}>
          <ProductDetailBody params={params} />
        </Suspense>
      </main>
      <footer className="bg-obsidian px-6 py-10 text-center text-xs text-white/45 md:px-14">
        FZN is a portfolio demo — not a real store. Payments are simulated.
      </footer>
    </PageTransition>
  );
}
