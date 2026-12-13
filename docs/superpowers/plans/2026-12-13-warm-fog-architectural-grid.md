# FZN Architectural Grid Texture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the Architectural Hairline Grid + Gold Crosshair + Matte Grain pattern (`.fog-surface`) across all Warm Fog page backgrounds while keeping small inputs, pills, and buttons solid.

**Architecture:** Define `.fog-surface` in `src/app/globals.css` using pure CSS SVG data-URIs (`192px` grid + gold crosshair + `feTurbulence` grain), wrap Home's lower sections in one seamless `fog-surface` container, and add `fog-surface` to every Warm Fog `<main>`.

**Tech Stack:** Next.js 16.5.1, Tailwind CSS 4, Vitest, TypeScript, ESLint.

**Spec:** `docs/superpowers/specs/2026-12-13-warm-fog-architectural-grid-design.md`

## Global Constraints
- Background base remains Warm Fog (`#c0c0bc`)
- Architectural grid lines: `48px` minor (`rgba(13,13,13,0.045)`), `192px` major (`rgba(13,13,13,0.08)`), gold crosshair (`rgba(176,141,60,0.42)`), matte grain opacity `0.055`
- Small UI elements (`input`, filter pills, CTA buttons using `bg-ivory`) remain un-patterned
- All white text stays `#ffffff`

---

### Task 1: Add `.fog-surface` CSS utility in `src/app/globals.css`
- [ ] Add `.fog-surface` layer utility with combined SVG grain + architectural grid + gold crosshair (`background-size: 180px 180px, 192px 192px`).

### Task 2: Apply `.fog-surface` seamlessly across Warm Fog pages
- [ ] Wrap Home lower sections (`src/app/page.tsx`) in one shared `<div className="relative -mt-10 rounded-t-[3rem] bg-ivory fog-surface">` while keeping `#brands`, `#about`, and `<Suspense>` intact.
- [ ] Add `fog-surface` to `<main>` in `/shop`, `/shop/[slug]`, `/cart`, `/checkout`, `/account`, `/orders`, `/orders/[id]`, `/admin`, `/admin/products`, and `/admin/orders`.

### Task 3: Verify tests, build, and live browser rendering
- [ ] Run `npm test; npx tsc --noEmit; npm run lint; npm run build` (exit 0).
- [ ] Restart production server on port 3001 and visually inspect `/` and `/shop` in browser (confirm grid + crosshair + grain visible with `0` console errors).
- [ ] Commit on `main`.
