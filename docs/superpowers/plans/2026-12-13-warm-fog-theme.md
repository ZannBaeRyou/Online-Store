# FZN Warm Fog Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the Warm Fog grey palette (`#C0C0BC` surface, `#CECECA` cards, `#4A4A47` muted text) across all FZN light surfaces while keeping every white text (`#FFFFFF`) and active navbar pill crisp white.

**Architecture:** Update CSS theme variables in `src/app/globals.css` (`--ivory`, `--fog-card`, `--stone`), convert dark-surface `text-ivory` buttons and white navbar pills to `text-white`/`bg-white`, and update translucent white card backgrounds on Warm Fog pages to `bg-fog-card/85`–`90`.

**Tech Stack:** Next.js 16.5.1, Tailwind CSS 4 (`@theme inline`), Vitest, TypeScript, ESLint.

**Spec:** `docs/superpowers/specs/2026-12-13-warm-fog-theme-design.md`

## Global Constraints
- Surface color: `#c0c0bc` (`--ivory`)
- Elevated card color: `#cececa` (`--fog-card`)
- Muted label color: `#4a4a47` (`--stone`)
- Primary dark color: `#0d0d0d` (`--obsidian`)
- All white text stays `#ffffff` (`text-white`); zero `text-ivory` remaining anywhere in `src/`
- Floating `PillNav` active pill stays `bg-white` with `text-obsidian`

## Review Focus
- Dark buttons (`Add to Cart`, `Search`, `Filters` active, `Browse full catalog`, `Admin Panel`) still render crisp `#FFFFFF` text, not `#C0C0BC`.
- Translucent white card wrappers (`bg-white/60`–`80`) on `/`, `/shop`, `/cart`, `/checkout`, `/account`, `/orders`, and `/admin` render `#CECECA` Warm Fog rather than white stickers.
- `PillNav` active white pill still snaps cleanly and contrasts `#0D0D0D` on `#FFFFFF`.
- Secondary muted text (`text-stone`) remains clearly legible on `#C0C0BC` and `#CECECA`.
- No `#f4f4f2` or unintended `bg-white/` surfaces remain in light-mode sections.

---

### Task 1: Update CSS tokens in `src/app/globals.css`
**Files:**
- Modify: `src/app/globals.css:3-21`

- [ ] **Step 1:** Update `--ivory` to `#c0c0bc`, add `--fog-card: #cececa` (and `--color-fog-card: var(--fog-card)` in `@theme inline`), and update `--stone` to `#4a4a47`.
- [ ] **Step 2:** Verify `src/app/globals.css` builds cleanly with Tailwind CSS 4.

### Task 2: Preserve white text & white navbar pill, convert light cards to `bg-fog-card`
**Files:**
- Modify: `src/components/PillNav.tsx`
- Modify: `src/components/AdminNav.tsx`
- Modify: `src/components/ShopFilters.tsx`
- Modify: `src/components/AddToCartButton.tsx`
- Modify: `src/components/CartView.tsx`
- Modify: `src/components/CheckoutForm.tsx`
- Modify: `src/components/AdminOrdersClient.tsx`
- Modify: `src/components/AdminProductsClient.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/shop/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/app/checkout/page.tsx`
- Modify: `src/app/orders/page.tsx`
- Modify: `src/app/orders/[id]/page.tsx`
- Modify: `src/app/admin/page.tsx`

- [ ] **Step 1:** Replace every `text-ivory` with `text-white`, replace `PillNav`/`AdminNav` active pill `bg-ivory`/`border-ivory` with `bg-white`/`border-white`, and replace `bg-white/50|60|70|75|80` card containers with `bg-fog-card/85` or `bg-fog-card/90`.
- [ ] **Step 2:** Verify zero `text-ivory` and zero `bg-white/[5-8]0` remain via workspace search.

### Task 3: Full test, lint, build & live browser verification
- [ ] **Step 1:** Run `npm test; npx tsc --noEmit; npm run lint; npm run build` and verify exit code 0 across all checks.
- [ ] **Step 2:** Restart `next start -p 3001` and verify rendered computed colors (`#c0c0bc` Warm Fog surface, `#cececa` card, `#ffffff` white text & navbar pill, `0` console errors) on `/` and `/shop` in the browser.
- [ ] **Step 3:** Commit changes cleanly on `main`.
