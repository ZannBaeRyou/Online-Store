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

          {/* Contact Me (Icon Links) */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-gold">Contact me</h3>
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/fauzanayb19?jplx=cmxwMWNlamI2MTZv"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @fauzanayb19"
                title="Instagram · @fauzanayb19"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-charcoal text-white/85 transition-all hover:-translate-y-0.5 hover:border-gold hover:text-gold"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="mailto:fauzanayub9b@gmail.com"
                aria-label="Email fauzanayub9b@gmail.com"
                title="Email · fauzanayub9b@gmail.com"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-charcoal text-white/85 transition-all hover:-translate-y-0.5 hover:border-gold hover:text-gold"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
            </div>
            <p className="text-xs text-white/45">Curated by Fauzan · 2026</p>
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
