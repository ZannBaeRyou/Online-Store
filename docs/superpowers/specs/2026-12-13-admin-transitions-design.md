# FZN Admin Console Transitions & Sliding Pill Design

**Date:** 2026-12-13
**Status:** Approved by user (`/executing-plans`)

## Intent
Bring the exact storefront navigation polish to `/admin`: a persistent `AdminNav` with a sliding white pill indicator (`bg-white text-obsidian`), gold pending link indicator (`useLinkStatus()`), smooth scrolling (`SmoothScroll`), and editorial `<PageTransition>` (`noir-page-enter` / `noir-page-exit`) between Overview, Products, and Orders.

## Architecture
1. **Persistent Layout (`src/app/admin/layout.tsx`)**: Mount `<Suspense fallback={null}><AdminNav /></Suspense>` once for `/admin/*` so `AdminNav` never unmounts/remounts during tab switches, allowing the sliding pill to animate smoothly and `viewTransitionName: "admin-nav"` to anchor the header in `globals.css`.
2. **Client `AdminNav` (`src/components/AdminNav.tsx`)**: Use `usePathname()` + `getActiveAdminKey(pathname)`, snap pill on first mount without sliding from Overview, animate pill width/transform on route change, and show `PendingGoldBar` via `useLinkStatus()`.
3. **Admin Pages**: Remove `<AdminNav active="..." />` from `admin/page.tsx`, `admin/products/page.tsx`, and `admin/orders/page.tsx`, and wrap each page's content in `<PageTransition><SmoothScroll />...</PageTransition>`.
