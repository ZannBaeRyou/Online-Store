# FZN Account Bento Console Design

**Date:** 2026-12-13
**Status:** Approved by user (`/executing-plans`)

## Intent
Replace the single plain card on `/account` with a Bento Console (refs: Polestar, Apple Wallet, Nothing) that matches Home and `/shop`: obsidian header curving into the `.fog-surface` grid, a dark FZN. PASS card, live metric tiles, recent orders, and an identity strip. Real data from `profiles`, `cart_items`, `orders`.

## Layout
- Header (`bg-obsidian`, white text): eyebrow "Member Dossier", role badge, "Welcome back, {name}.", email/phone mono line, `Admin Console` link (admins only) and dark `Sign out`.
- Body (`.fog-surface`, `rounded-t-[2.5rem]`, `-mt-8`): 12-col grid.
  - FZN. PASS (5 cols, obsidian): initials monogram, name, serial `FZN-{year}-{id6}`, barcode strip, member-since year.
  - Metrics (7 cols, 3 tiles): Active Cart (item count + subtotal), Total Orders (count + pending/paid), Demo Spend (sum of paid/shipped).
  - Recent Orders (7 cols): up to 3 latest, link to `/orders/[id]`, empty state with `Explore catalog`.
  - Identity strip (12 cols): login method, currency IDR, saved address summary, `Continue shopping`.

## Constraints
- Server Component inside `<Suspense>` with Bento skeleton (Next 16 `cacheComponents`).
- Data fetched in parallel with `Promise.all`.
- White text stays `#FFFFFF`; `SignOutButton` gets a `variant="dark"` prop.
