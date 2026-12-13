"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { getActiveAdminKey, type AdminNavKey } from "@/lib/nav-active";

const items: { key: AdminNavKey; href: string; label: string }[] = [
  { key: "overview", href: "/admin", label: "Overview" },
  { key: "products", href: "/admin/products", label: "Products" },
  { key: "orders", href: "/admin/orders", label: "Orders" },
];

function PendingGoldBar() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] overflow-hidden rounded-full"
    >
      <span className="noir-pending-bar block h-full w-1/3 rounded-full bg-gold" />
    </span>
  );
}

export default function AdminNav() {
  const pathname = usePathname();
  const activeKey = getActiveAdminKey(pathname);

  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Partial<Record<AdminNavKey, HTMLAnchorElement | null>>>({});
  const wasVisibleRef = useRef(false);

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const track = trackRef.current;
    if (!pill || !track) return;

    const positionPill = () => {
      const target = activeKey ? itemRefs.current[activeKey] : null;
      if (!target) {
        wasVisibleRef.current = false;
        pill.style.opacity = "0";
        return;
      }

      if (!wasVisibleRef.current) {
        // Snap on initial mount so direct loads on /admin/products or /admin/orders never slide from Overview.
        pill.style.transition = "none";
        pill.style.width = `${target.offsetWidth}px`;
        pill.style.transform = `translateX(${target.offsetLeft}px)`;
        void pill.offsetWidth;
        pill.style.transition = "";
        pill.style.opacity = "1";
        wasVisibleRef.current = true;
        return;
      }

      pill.style.opacity = "1";
      pill.style.width = `${target.offsetWidth}px`;
      pill.style.transform = `translateX(${target.offsetLeft}px)`;
    };

    positionPill();
    const ro = new ResizeObserver(positionPill);
    ro.observe(track);
    return () => ro.disconnect();
  }, [activeKey]);

  return (
    <header
      style={{ viewTransitionName: "admin-nav" }}
      className="relative z-40 border-b border-white/10 bg-obsidian px-6 py-5 text-white md:px-14"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-semibold tracking-[0.25em]">
            FZN<span className="text-gold">.</span>
          </Link>
          <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-gold">
            Admin Console
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          <div ref={trackRef} className="relative flex items-center gap-1 rounded-full p-1">
            <span
              ref={pillRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-white shadow-sm transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {items.map((it) => {
              const isActive = activeKey === it.key;
              return (
                <Link
                  key={it.key}
                  ref={(el) => {
                    itemRefs.current[it.key] = el;
                  }}
                  href={it.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative z-10 rounded-full px-4 py-1.5 text-xs uppercase tracking-widest transition-colors duration-300 ${
                    isActive ? "text-obsidian" : "text-white/70 hover:text-white"
                  }`}
                >
                  {it.label}
                  <PendingGoldBar />
                </Link>
              );
            })}
          </div>
          <Link
            href="/shop"
            className="relative ml-2 rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-widest text-white/70 transition-colors hover:border-gold hover:text-gold"
          >
            Storefront ↗
            <PendingGoldBar />
          </Link>
        </nav>
      </div>
    </header>
  );
}
