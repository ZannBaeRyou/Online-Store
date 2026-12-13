# FZN Catalog Expansion Design (Paket A)

**Date:** 2026-12-13
**Status:** Approved by user (`setujuu`)

## Intent & Goal
Expand the FZN portfolio catalog from `18` curated items (`6` brands, `6` categories) to **45–48 flagship items** across **12 brands** and **8 categories**, adding **Microphone** and **IEM** categories while strictly maintaining official transparent/studio-cutout manufacturer imagery that looks clean on FZN's `#161616` radial dark cards.

## Scope & Additions
- **Categories (6 -> 8)**: Keep `mouse`, `keyboard`, `headset`, `monitor`, `mousepad`, `controller`; add `microphone` (`Microphone`) and `iem` (`IEM`).
- **Brands (6 -> 12)**: Keep `logitech-g`, `razer`, `steelseries`, `asus-rog`, `wooting`, `sony`; add `hyperx` (`HyperX`), `corsair` (`Corsair`), `elgato` (`Elgato`), `zowie` (`BenQ ZOWIE`), `keychron` (`Keychron`), `pulsar` (`Pulsar`).
- **Photography Quality Gate**:
  - Every new product uses an official studio PNG or WebP cutout downloaded into `public/products/` (no white-box backgrounds, watermarks, or low-res thumbnails).
  - Verify image dimensions/alpha channel via Node/PowerShell or Playwright/visual inspection; discard or replace any candidate that fails transparency or clarity on `#161616`.
  - Document every file, product, brand, and source CDN in `docs/image-credits.md`.
- **Catalog & DB Synchronization**:
  - Update `src/lib/catalog-data.ts` (`curatedCatalog`) and `supabase/seed.sql`.
  - Sync all brands, categories, and products idempotently to the live Supabase instance via `SUPABASE_SERVICE_ROLE_KEY` (never printed/committed) and trigger Next.js catalog cache refresh (`next build` + `next start`).
