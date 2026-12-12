"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/#brands", label: "Brands" },
  { href: "/#about", label: "About" },
  { href: "/account", label: "Account" },
];

export default function PillNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-5 z-50 flex flex-col items-center px-4">
      <nav
        aria-label="Primary navigation"
        className="flex w-full max-w-3xl items-center justify-between rounded-full border border-white/10 bg-obsidian/80 py-2 pl-5 pr-2 text-sm text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl"
      >
        <Link href="/" className="font-semibold tracking-[0.25em]">
          NOIR<span className="text-gold">.</span>
        </Link>

        <ul className="hidden gap-7 text-white/70 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="transition-colors hover:text-white">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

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
            className="rounded-full bg-ivory px-5 py-2 font-medium text-obsidian transition-colors hover:bg-gold hover:text-white"
          >
            Cart
          </Link>
        </div>
      </nav>

      {open && (
        <div className="mt-2 w-full max-w-3xl rounded-3xl border border-white/10 bg-obsidian/95 p-4 text-sm text-white shadow-2xl backdrop-blur-xl md:hidden">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-white/80 transition-colors hover:bg-white/5 hover:text-gold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
