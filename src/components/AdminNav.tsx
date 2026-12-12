import Link from "next/link";

export default function AdminNav({ active }: { active: "overview" | "products" | "orders" }) {
  const items = [
    { key: "overview", href: "/admin", label: "Overview" },
    { key: "products", href: "/admin/products", label: "Products" },
    { key: "orders", href: "/admin/orders", label: "Orders" },
  ] as const;

  return (
    <header className="border-b border-white/10 bg-obsidian px-6 py-5 text-white md:px-14">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-semibold tracking-[0.25em]">
            NOIR<span className="text-gold">.</span>
          </Link>
          <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-gold">
            Admin Console
          </span>
        </div>

        <nav className="flex items-center gap-2">
          {items.map((it) => (
            <Link
              key={it.key}
              href={it.href}
              className={`rounded-full px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                active === it.key
                  ? "bg-ivory text-obsidian"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {it.label}
            </Link>
          ))}
          <Link
            href="/shop"
            className="ml-2 rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-widest text-white/70 hover:border-gold hover:text-gold"
          >
            Storefront ↗
          </Link>
        </nav>
      </div>
    </header>
  );
}
