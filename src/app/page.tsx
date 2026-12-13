import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import HeroPreviewCard from "@/components/HeroPreviewCard";
import PageTransition from "@/components/PageTransition";
import ProductCard from "@/components/ProductCard";
import SmoothScroll from "@/components/SmoothScroll";
import TextReveal from "@/components/TextReveal";
import { listProducts } from "@/lib/products";

const stats = [
  { n: "6+", l: "Flagship brands" },
  { n: "18", l: "Studio-curated gear" },
  { n: "0ms", l: "Visual clutter" },
];

async function HeroPreviewSlot() {
  const all = await listProducts({});
  const featured = all.filter((p) => p.featured).slice(0, 4);
  return <HeroPreviewCard items={featured} />;
}

async function CatalogShowcaseSections() {
  const all = await listProducts({});
  const featured = all.filter((p) => p.featured);
  const duo = featured.slice(0, 2);

  return (
    <>
      <section id="brands" className="px-6 pb-24 md:px-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Curated flagships</p>
            <h2 className="mt-3 text-3xl font-medium leading-tight md:text-5xl">
              Built for focus from the first click.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-stone">
              Every mouse, keyboard, headset, and OLED display in FZN is selected for material honesty,
              acoustic restraint, and tournament-grade hardware.
            </p>
            <Link
              href="/shop"
              className="mt-7 inline-block rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold"
            >
              Browse full catalog
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {duo.map((item) => (
              <ProductCard key={item.slug} product={item} morph={false} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-28 md:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex items-end justify-between border-t border-black/10 pt-14">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-stone">Collection</p>
              <h2 className="mt-2 text-3xl font-medium md:text-4xl">Featured hardware</h2>
            </div>
            <Link href="/shop" className="text-sm text-obsidian underline-offset-4 hover:text-gold hover:underline">
              View all {all.length} →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function Home() {
  return (
    <PageTransition>
      <SmoothScroll />

      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-obsidian px-6 pb-20 pt-36 text-white md:px-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(176,141,60,0.22),transparent_58%)]" />
        <div className="pointer-events-none absolute right-[2%] top-24 hidden h-[520px] w-[540px] opacity-90 lg:block">
          <Image
            src="/products/steelseries-arctis-nova-pro.webp"
            alt="Arctis Nova Pro Wireless studio showcase"
            fill
            priority
            className="object-contain drop-shadow-[0_40px_90px_rgba(0,0,0,0.85)]"
            sizes="540px"
          />
        </div>

        <div className="relative z-10 max-w-2xl">
          <p className="mb-5 text-xs uppercase tracking-[0.35em] text-gold">Gaming gear, refined</p>
          <h1 className="text-5xl font-medium leading-[1.03] tracking-tight md:text-7xl">
            Precision,<br />without the noise.
          </h1>
          <p className="mt-6 max-w-md text-white/65">
            Hand-picked peripherals from the world&apos;s best brands, staged like industrial sculpture.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="rounded-full bg-ivory px-7 py-3 text-sm font-medium text-obsidian transition-colors hover:bg-gold hover:text-white"
            >
              Explore the collection
            </Link>
            <Link
              href="/shop?category=keyboard"
              className="rounded-full border border-white/15 px-6 py-3 text-sm text-white/80 transition-colors hover:border-gold hover:text-gold"
            >
              Keyboards
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-14 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="select-none text-[21vw] font-semibold leading-[0.85] tracking-tighter text-white/[0.06] lg:text-[14vw]">
            FZN
          </div>
          <Suspense fallback={<div className="h-36 w-full max-w-xs rounded-3xl bg-charcoal/60" />}>
            <HeroPreviewSlot />
          </Suspense>
        </div>
      </section>

      <div className="fog-surface relative -mt-10 rounded-t-[3rem] bg-ivory">
        <section className="px-6 py-28 md:px-14">
          <div className="mx-auto max-w-5xl">
            <TextReveal
              className="text-3xl font-medium leading-snug md:text-5xl"
              text="We strip away the neon and the noise. What remains is gear that performs, shown with the calm it has earned."
            />
          </div>
        </section>

        <Suspense fallback={<div className="h-96" />}>
          <CatalogShowcaseSections />
        </Suspense>

        <section id="about" className="px-6 pb-28 md:px-14">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[2rem] bg-obsidian p-8 text-white lg:col-span-7 md:p-10">
            <span className="text-xs uppercase tracking-[0.3em] text-gold">Editorial standard</span>
            <div className="my-8">
              <p className="text-2xl font-light leading-relaxed text-white/90 md:text-3xl">
                &ldquo;Hardware deserves architectural clarity—matte surfaces, honest proportions, and zero distractions.&rdquo;
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/50">
              <span>FZN Curatorial Desk</span>
              <span>Curated by Fauzan · 2026</span>
            </div>
          </div>

          <div className="grid gap-6 rounded-[2rem] border border-black/10 bg-fog-card/85 p-8 lg:col-span-5">
            {stats.map((s) => (
              <div key={s.l} className="flex items-baseline justify-between border-b border-black/10 pb-4 last:border-b-0 last:pb-0">
                <div className="text-5xl font-light tracking-tight">{s.n}</div>
                <div className="text-sm text-stone">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        </section>
      </div>

      <footer className="bg-obsidian px-6 py-10 text-center text-xs text-white/45 md:px-14">
        FZN is a portfolio demo by Fauzan — not a real store. Payments are simulated. Product names and images belong to their respective brands.
      </footer>
    </PageTransition>
  );
}
