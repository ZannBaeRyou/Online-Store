# FZN Architectural Grid Texture Design (Opsi 2)

**Date:** 2026-12-13
**Status:** Approved by user (`/executing-plans`)

## Intent & Why
Add a refined, non-cheesy architectural drafting texture (**Opsi 2**: `48px` minor hairline grid, `192px` major hairline grid, subtle `#B08D3C` gold `+` crosshairs, and matte SVG grain) over FZN's Warm Fog (`#C0C0BC`) surfaces so large sections look tactile and precision-engineered like Braun/Linear editorial hardware showcases rather than flat grey.

## Architecture Decisions
1. **Dedicated `.fog-surface` utility (`src/app/globals.css`)**:
   - Keep `.bg-ivory` solid `#c0c0bc` so small inputs, filter pills, and the Hero `Explore the collection` CTA button do not show tiled lines inside them.
   - Define `.fog-surface` with dual layered SVG `background-image` (fine `48px`/`192px` architectural grid + gold `#B08D3C` crosshair at `(96, 96)` and `feTurbulence` matte grain at `0.055` opacity).
2. **Seamless Home Wrapper (`src/app/page.tsx`)**:
   - Wrap the lower Warm Fog sections (`TextReveal` manifesto, `#brands` + `Featured hardware` inside `<Suspense>`, and `#about`) in a single `.bg-ivory.fog-surface.rounded-t-[3rem]` container so the `192px` grid never resets at section seams.
3. **All Warm Fog Page Surfaces**:
   - Apply `fog-surface` alongside `bg-ivory` on `/shop`, `/shop/[slug]`, `/cart`, `/checkout`, `/account`, `/orders`, `/orders/[id]`, `/admin`, `/admin/products`, and `/admin/orders` `<main>` containers.
