"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getActiveNavKey, type NavKey } from "@/lib/nav-active";

const links: { key: Exclude<NavKey, "cart">; href: string; label: string; hash?: string }[] = [
  { key: "home", href: "/", label: "Home" },
  { key: "shop", href: "/shop", label: "Shop" },
  { key: "brands", href: "/#brands", label: "Brands", hash: "#brands" },
  { key: "about", href: "/#about", label: "About", hash: "#about" },
  { key: "account", href: "/account", label: "Account" },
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

export default function PillNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Partial<Record<NavKey, HTMLAnchorElement | null>>>({});
  const wasVisibleRef = useRef(false);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  const activeKey = getActiveNavKey(pathname, pathname === "/" ? hash : "");

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const track = trackRef.current;
    if (!pill || !track) return;

    const positionPill = () => {
      const target = activeKey && activeKey !== "cart" ? itemRefs.current[activeKey] : null;
      if (!target) {
        wasVisibleRef.current = false;
        pill.style.opacity = "0";
        return;
      }

      if (!wasVisibleRef.current) {
        // Snap into place before fading in so initial load or Cart -> nav never slides from Home (0px).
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

  if (pathname.startsWith("/admin")) return null;

  const isCartActive = activeKey === "cart";

  function handleNavClick(l: (typeof links)[number]) {
    // Only update hash when staying on or navigating to a "/" target;
    // never wipe #brands/#about before leaving "/" or the pill jumps to Home mid-navigation.
    if (l.href === "/" || l.hash) {
      setHash(l.hash ?? "");
    }
  }

  return (
    <header
      style={{ viewTransitionName: "pill-nav" }}
      className="fixed inset-x-0 top-5 z-50 flex flex-col items-center px-4"
    >
      <nav
        aria-label="Primary navigation"
        className="relative flex w-full max-w-3xl items-center justify-between rounded-full border border-white/10 bg-obsidian/85 py-1.5 pl-5 pr-1.5 text-sm text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl"
      >
        <Link
          href="/"
          onClick={() => setHash("")}
          className="font-semibold tracking-[0.25em]"
        >
          NOIR<span className="text-gold">.</span>
        </Link>

        <div ref={trackRef} className="relative hidden items-center gap-1 rounded-full p-1 md:flex">
          <span
            ref={pillRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full bg-ivory shadow-sm transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          {links.map((l) => {
            const isActive = activeKey === l.key;
            return (
              <Link
                key={l.key}
                ref={(el) => {
                  itemRefs.current[l.key] = el;
                }}
                href={l.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleNavClick(l)}
                className={`relative z-10 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors duration-300 ${
                  isActive ? "text-obsidian" : "text-white/70 hover:text-white"
                }`}
              >
                {l.label}
                <PendingGoldBar />
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xs text-white/80 transition-colors hover:border-gold hover:text-white md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
          <Link
            href="/cart"
            aria-current={isCartActive ? "page" : undefined}
            className={`relative rounded-full border px-5 py-2 text-xs font-medium tracking-wide transition-all duration-300 ${
              isCartActive
                ? "border-ivory bg-ivory text-obsidian"
                : "border-gold/45 bg-white/5 text-white hover:border-gold hover:bg-gold hover:text-white"
            }`}
          >
            Cart
            <PendingGoldBar />
          </Link>
        </div>
      </nav>

      {open && (
        <div className="mt-2 w-full max-w-3xl rounded-3xl border border-white/10 bg-obsidian/95 p-4 text-sm text-white shadow-2xl backdrop-blur-xl md:hidden">
          <ul className="flex flex-col gap-1">
            {links.map((l) => {
              const isActive = activeKey === l.key;
              return (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      handleNavClick(l);
                      setOpen(false);
                    }}
                    className={`block rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-ivory text-obsidian"
                        : "text-white/80 hover:bg-white/5 hover:text-gold"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
