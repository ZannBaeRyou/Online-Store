# FZN Account Bento Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Rebuild `/account` as the approved Bento Console.

**Architecture:** Server Component fetches profile, cart, orders in parallel; renders obsidian header + `.fog-surface` bento grid; `SignOutButton` gains `variant`.

**Spec:** `docs/superpowers/specs/2026-12-13-account-bento-console-design.md`

## Global Constraints
- Palette tokens only (`obsidian`, `fog-card`, `stone`, `gold`); white text stays `text-white`.
- No `Date.now()` in server render.

### Task 1: SignOutButton variant
- [ ] Add `variant?: "light" | "dark"` to `src/components/SignOutButton.tsx` (default `light`).

### Task 2: Account page
- [ ] Rewrite `src/app/account/page.tsx` with `AccountBody`, `AccountSkeleton`, `AccountPage`.

### Task 3: Verify
- [ ] `npm test; npx tsc --noEmit; npm run lint; npm run build` exit 0.
- [ ] Restart `next start -p 3001`; check `/account` in browser, 0 console errors.
- [ ] Commit on `main`.
