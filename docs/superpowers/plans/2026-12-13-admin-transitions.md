# FZN Admin Console Transitions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Add persistent sliding white pill `AdminNav`, `PendingGoldBar`, `SmoothScroll`, and `<PageTransition>` across `/admin`, `/admin/products`, and `/admin/orders`.

**Architecture:** Extract `getActiveAdminKey` in `src/lib/nav-active.ts`, anchor `admin-nav` in `src/app/globals.css`, mount `AdminNav` in `src/app/admin/layout.tsx`, and wrap all 3 admin pages in `<PageTransition>`.

**Spec:** `docs/superpowers/specs/2026-12-13-admin-transitions-design.md`

### Task 1: `getActiveAdminKey` helper (TDD)
- [ ] Add failing test for `getActiveAdminKey` in `src/lib/nav-active.test.ts`, run `npx vitest run src/lib/nav-active.test.ts` (RED), implement in `src/lib/nav-active.ts` (GREEN).

### Task 2: `globals.css`, `AdminNav.tsx`, and `src/app/admin/layout.tsx`
- [ ] Anchor `::view-transition-group(admin-nav)` in `src/app/globals.css`.
- [ ] Upgrade `src/components/AdminNav.tsx` to `"use client"` with sliding white pill + `PendingGoldBar`.
- [ ] Create `src/app/admin/layout.tsx`.

### Task 3: Wrap admin pages & verify
- [ ] Update `admin/page.tsx`, `admin/products/page.tsx`, and `admin/orders/page.tsx` to use `<PageTransition>` and `<SmoothScroll />`.
- [ ] Run `npm test; npx tsc --noEmit; npm run lint; npm run build` (exit 0).
- [ ] Restart `next start -p 3001`, verify `/admin` redirect & 0 errors in browser, commit on `main`.
