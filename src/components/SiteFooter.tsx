import Link from "next/link";

const catalogLinks = [
  { href: "/shop", label: "All Gear" },
  { href: "/shop?category=mouse", label: "Mouse" },
  { href: "/shop?category=keyboard", label: "Keyboard" },
  { href: "/shop?category=headset", label: "Headset" },
  { href: "/shop?category=microphone", label: "Microphone" },
  { href: "/shop?category=iem", label: "IEM" },
  { href: "/shop?category=monitor", label: "Monitor" },
];

const storeLinks = [
  { href: "/", label: "Home" },
  { href: "/#brands", label: "Brands" },
  { href: "/#about", label: "About" },
  { href: "/account", label: "Account" },
  { href: "/orders", label: "Order History" },
  { href: "/cart", label: "Shopping Bag" },
];

const stackTags = ["Next.js 16", "TypeScript", "Tailwind 4", "Supabase"];

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-obsidian px-6 pb-10 pt-16 text-white md:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Identity */}
          <div className="space-y-5 lg:col-span-5">
            <Link href="/" className="inline-block text-lg font-semibold tracking-[0.25em] text-white">
              FZN<span className="text-gold">.</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              Gaming hardware staged with architectural restraint. Selected for material honesty,
              acoustic clarity, and zero visual noise.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[10px] uppercase tracking-widest">
              <span className="rounded-full border border-white/15 px-3 py-1 text-white/70">
                48 Studio Pieces
              </span>
              <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-gold">
                IDR Currency
              </span>
            </div>
          </div>

          {/* Catalog */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-gold">Catalog</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/65">
              {catalogLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Storefront */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-gold">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/65">
              {storeLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Creator & Contact */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-gold">
              Curated by Fauzan · 2026
            </h3>
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-white/40">Email</div>
                <a
                  href="mailto:fauzanayub9b@gmail.com"
                  className="mt-0.5 inline-block text-white/85 transition-colors hover:text-gold"
                >
                  fauzanayub9b@gmail.com
                </a>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-white/40">Instagram</div>
                <a
                  href="https://www.instagram.com/fauzanayb19?jplx=cmxwMWNlamI2MTZv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-block text-white/85 transition-colors hover:text-gold"
                >
                  @fauzanayb19 ↗
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {stackTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-charcoal px-2.5 py-0.5 font-mono text-[10px] text-white/55"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7 text-[11px] text-white/45">
          <p>FZN is a portfolio demo by Fauzan — not a real store. Payments are simulated.</p>
          <p>Product names and studio renders belong to their respective brands.</p>
        </div>
      </div>
    </footer>
  );
}
