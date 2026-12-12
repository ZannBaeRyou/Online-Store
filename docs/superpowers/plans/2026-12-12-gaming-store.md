# NOIR Gaming Store Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build NOIR, a premium monochrome+dark-gold gaming gear store (portfolio) with login, cart, Midtrans-sandbox checkout and an admin panel.

**Architecture:** Next.js App Router (TypeScript) on Vercel; Supabase for Postgres/Auth/Storage with RLS; server route handlers create Midtrans Snap transactions and receive signed webhooks. Pure logic (pricing, stock, signature check, IDR format) lives in `src/lib` and is unit-tested.

**Tech Stack:** Next.js, TypeScript, Tailwind, GSAP + Lenis, Supabase (`@supabase/ssr`), Midtrans Snap sandbox, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-12-gaming-store-design.md`

## Global Constraints
- UI language English; currency IDR formatted `Rp 1.250.000`.
- Palette: `#0D0D0D`, `#161616`, `#F4F4F2`, `#7A7A7A`, gold `#B08D3C` (hover `#8F7230`). No neon/RGB.
- Floating pill navbar; dark hero → ivory body; scroll-linked text reveal; respect `prefers-reduced-motion`.
- Login required before adding to cart (Google, Facebook, phone OTP).
- Payments: **demo provider only for now** (real gateway deferred, pluggable via `PaymentProvider`); visible "Portfolio demo — test payments" notice. Shipping = fixed fee `Rp 25.000`.
- Prices never trusted from client; secrets only in server env; RLS on all tables; `/admin` guarded in middleware AND RLS.
- Product photos only from official brand media; clean background; attribution in `docs/image-credits.md`.
- Targets: Lighthouse mobile perf ≥ 85.

## Review Focus
- Add-to-cart while logged out → login → returns and item is added once.
- Webhook replay / duplicate delivery must not decrement stock twice.
- Webhook with bad signature → 401, no state change.
- Two buyers, one remaining unit → exactly one order succeeds.
- Non-admin hitting `/admin` or admin API → 403/redirect.
- OTP spam from one number/IP → rate limited.

---

### Task 1: Scaffold, design tokens, IDR formatter
**Files:** Create Next.js app in repo root; `src/lib/money.ts`, `src/lib/money.test.ts`, `src/app/globals.css` (tokens), `.env.example`
**Interfaces:** Produces `formatIDR(amount: number): string`
- [ ] Test: `formatIDR(1250000) === "Rp 1.250.000"`, `formatIDR(0) === "Rp 0"`
- [ ] Run Vitest, see fail → implement with `Intl.NumberFormat("id-ID")` → pass
- [ ] Configure Tailwind theme with the palette; commit

### Task 2: Database schema, RLS, seed
**Files:** `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `scripts/seed-products.ts`
**Interfaces:** Produces tables `brands, categories, products(id,slug,name,brand_id,category_id,price_idr int,stock int,images text[],specs jsonb,active bool), profiles(id,role 'customer'|'admin'), cart_items(user_id,product_id,qty), orders(id,user_id,status 'pending'|'paid'|'failed'|'shipped'|'cancelled',total_idr,midtrans_order_id unique,stock_deducted bool), order_items(order_id,product_id,qty,unit_price_idr)`; SQL function `reserve_stock(p_order uuid) returns boolean`
- [ ] SQL tests (pgTAP or script): customer cannot read others' orders/cart; customer cannot write `products`; admin can
- [ ] Apply migration, make tests pass; seed 16–20 products / 5–6 brands
- [ ] Commit

### Task 3: Supabase clients + auth (Google, Facebook, phone OTP)
**Files:** `src/lib/supabase/{server,browser}.ts`, `src/app/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/lib/ratelimit.ts`
**Interfaces:** Produces `getUser(): Promise<User|null>`, `requireUser()`, `rateLimit(key: string, max: number, windowSec: number): Promise<boolean>`
- [ ] Test `rateLimit`: 3rd call within window with max=2 returns false
- [ ] Implement providers; phone OTP route calls `rateLimit` per phone and per IP
- [ ] Manual check: Google login works; Facebook with tester account; OTP with Twilio trial number; commit

### Task 4: Catalog data layer and pages
**Files:** `src/lib/products.ts`, `src/app/shop/page.tsx`, `src/app/shop/[slug]/page.tsx`
**Interfaces:** Produces `listProducts(f: {brand?, category?, minPrice?, maxPrice?, q?}): Promise<Product[]>`, `getProduct(slug): Promise<Product|null>`
- [ ] Tests for filter combinations and unknown slug → null
- [ ] Implement; build shop grid and detail (gallery, specs, stock badge); commit

### Task 5: Visual shell and motion system
**Files:** `src/components/{PillNav,Hero,ProductCard,TextReveal,SmoothScroll}.tsx`, `src/app/page.tsx`
- [ ] Build navbar, hero (wordmark, preview card), ivory body, bento product cards, stats, footer disclaimer
- [ ] Lenis + GSAP ScrollTrigger text reveal; reduced-motion fallback
- [ ] Playwright: homepage renders nav + hero, no console errors; screenshot review vs reference; commit

### Task 6: Product photography
**Files:** `public/products/*`, `docs/image-credits.md`
- [ ] For each seeded product fetch an official clean-background image (min 1200px, no watermark), record source URL; update `products.images`; commit

### Task 7: Cart
**Files:** `src/lib/cart.ts`, `src/app/api/cart/route.ts`, `src/app/cart/page.tsx`
**Interfaces:** Produces `addToCart(userId, productId, qty)`, `computeTotals(items): {subtotal, shipping, total}` (shipping 25000)
- [ ] Tests: totals; qty > stock rejected; unauthenticated API → 401
- [ ] Implement; logged-out "Add" redirects to `/login?next=…` then auto-adds once; commit

### Task 8: Checkout + payment provider (gateway deferred)
**Files:** `src/lib/payments/{types,demo}.ts`, `src/app/api/checkout/route.ts`, `src/app/checkout/page.tsx`, `src/app/pay/demo/[orderId]/page.tsx`
**Interfaces:** Produces `interface PaymentProvider { createPayment(order): Promise<{redirectUrl: string}>; verifyWebhook(req): boolean }`; `demoProvider` (simulated pay page with Pay / Fail buttons that call the webhook handler with a signed body). A real gateway later = one new file implementing `PaymentProvider`.
- [ ] Tests: `demoProvider.verifyWebhook` true/false cases; server recomputes total from DB prices ignoring client values
- [ ] Implement; run demo payment manually; commit

### Task 9: Webhook, stock, order status
**Files:** `src/app/api/midtrans/webhook/route.ts`, `src/app/orders/[id]/page.tsx`
- [ ] Tests: bad signature → 401; duplicate "settlement" deducts stock once (`stock_deducted`); concurrent last-unit orders → one succeeds
- [ ] Implement via `reserve_stock`; order status page; commit

### Task 10: Admin panel
**Files:** `src/middleware.ts`, `src/app/admin/{page,products,orders}/…`
- [ ] Tests: non-admin → redirect/403 on pages and admin APIs; admin CRUD product incl. image upload to Storage; order status update
- [ ] Dashboard: revenue (test), orders by status, top products; styled in same system; commit

### Task 11: Polish, accessibility, performance
- [ ] Mobile layouts, focus states, alt text, Lighthouse ≥ 85 mobile; fix image sizes/lazy loading; commit

### Task 12: Deploy and docs
- [ ] `README.md` (setup, env vars, Facebook tester note, Twilio cost note, sandbox cards), deploy to Vercel, E2E Playwright run on preview: browse → login → add → checkout → paid → visible in admin

---

## Self-Review
- Spec coverage: visuals (5), catalog (4), photos (6), login (3), cart (7), payment (8–9), admin (10), perf/a11y (11), docs/disclaimer (5, 12). No gaps found.
- Types consistent: `formatIDR`, `computeTotals`, `verifySignature`, `reserve_stock` used with the same names across tasks.
- Proportion: plan is deliberately signature-level.
