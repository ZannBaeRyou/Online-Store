# FZN Catalog Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand FZN catalog to 45–48 products across 12 brands and 8 categories with verified transparent studio PNG/WebP renders, synced cleanly in `curatedCatalog`, `supabase/seed.sql`, and live Supabase.

**Architecture:** Research official manufacturer CDN studio cutout image URLs, download and validate PNG/WebP transparency & dimensions into `public/products/`, update `src/lib/catalog-data.ts`, `supabase/seed.sql`, and `docs/image-credits.md`, run an idempotent Supabase upsert script, then run full test/build and browser verification.

**Tech Stack:** Next.js 16.5.1, TypeScript, Supabase (`@supabase/supabase-js`), Vitest, ESLint.

**Spec:** `docs/superpowers/specs/2026-12-13-catalog-expansion-design.md`

## Global Constraints
- Total products target: `45–48` (`prod-01` .. `prod-48`)
- Every image saved locally under `public/products/` (PNG/WebP transparent cutout or clean dark studio render; NO opaque white rectangles)
- Prices realistic in IDR (`priceIdr > 0`, integer)
- Every product has accurate specs (`Record<string, string>`) and restrained editorial tagline matching FZN voice
- Never print or commit `.env.local` secrets

---

### Task 1: Source & Download Verified Studio Cutout Renders
- [ ] Search official brand CDNs (`resource.logitechg.com`, `medias-p1.phoenix.razer.com`, `images.ctfassets.net/hmm5mo4qf4mf`, `dlcdnwebimgs.asus.com`, `wooting-website.ams3.cdn.digitaloceanspaces.com`, `media.direct.playstation.com`, HyperX, Corsair, Elgato, Keychron, Pulsar, BenQ ZOWIE, Sony INZONE, etc.) for ~28–30 flagship products spanning `Mouse`, `Keyboard`, `Headset`, `Monitor`, `Mousepad`, `Controller`, `Microphone`, and `IEM`.
- [ ] Download images to `public/products/` and verify file type (PNG/WebP/AVIF), file size (>15 KB), dimensions, and alpha/corner transparency (no opaque white `#FFFFFF` corner boxes).

### Task 2: Update `src/lib/catalog-data.ts`, `supabase/seed.sql`, and `docs/image-credits.md`
- [ ] Append all verified brands, categories, and products cleanly with unique `id` (`prod-19`..), unique `slug`, accurate specs, and realistic IDR pricing.
- [ ] Keep `docs/image-credits.md` updated with exact CDN attribution for every file.

### Task 3: Sync Live Supabase Catalog & Verify End-to-End
- [ ] Upsert `brands`, `categories`, and `products` to Supabase Postgres using `.env.local` `SUPABASE_SERVICE_ROLE_KEY` via a temporary one-off script (removed or kept out of app runtime, no secrets logged).
- [ ] Run `npm test; npx tsc --noEmit; npm run lint; npm run build` (exit 0).
- [ ] Restart `next start -p 3001` and verify `/shop` in browser (total piece count, new `Microphone` & `IEM` categories, new brands, clean cutout images on `#161616` cards, `0` broken images, `0` console errors).
