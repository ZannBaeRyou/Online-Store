# FZN Warm Fog Theme Design

**Date:** 2026-12-13
**Status:** Approved by user (`kerjakan`)

## Intent & Why
Replace the bright off-white (`#F4F4F2`) page and card surfaces across FZN with the matte **Warm Fog** grey palette (`#C0C0BC` surface, `#CECECA` card) selected from `fzn-grey-theme-sim.html`, reducing glare while keeping all existing white text (`#FFFFFF`) strictly white and maintaining crisp legibility.

## Palette & Token Decisions
- **Main light surface (`--ivory`)**: `#c0c0bc` (Warm Fog) — applies across light page/section backgrounds (`bg-ivory`) and pill/input surfaces.
- **Elevated card surface (`--fog-card` / `--color-fog-card`)**: `#cececa` — replaces translucent white cards (`bg-white/50`–`bg-white/80`) on Warm Fog sections so cards blend cohesively instead of appearing bright white.
- **Muted secondary text (`--stone`)**: `#4a4a47` — darkened from `#7a7a7a` to preserve high readability against `#C0C0BC` and `#CECECA`.
- **White text & white navbar pill preserved (`#FFFFFF`)**:
  - All dark-button `text-ivory` occurrences are changed to `text-white` so dark CTAs never turn grey.
  - Floating navbar active pill (`PillNav.tsx`) and admin active tab (`AdminNav.tsx`) use `bg-white` (crisp white) rather than Warm Fog.
  - All existing `text-white` elements on dark surfaces (`bg-obsidian`, `bg-charcoal`, Hero, `ProductCard`, Editorial card, Footer) remain `#FFFFFF`.

## Approaches Considered
1. **Mutate `--ivory` hex only**: Rejected because `text-ivory` is used on dark buttons (`Add to Cart`, `Search`, `Browse full catalog`) and `bg-ivory` is used on the white navbar pill; changing `--ivory` alone would tint white text and the navbar pill grey.
2. **Token update + semantic separation (Selected)**: Update `--ivory` (`#c0c0bc`), add `--fog-card` (`#cececa`), tighten `--stone` (`#4a4a47`), replace `text-ivory` on dark buttons with `text-white`, keep navbar active pill `bg-white`, and migrate `bg-white/50`–`80` light cards to `bg-fog-card/85`–`90`.
