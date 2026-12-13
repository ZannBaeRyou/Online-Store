# Editorial Page Transitions & Sliding Pill Nav Implementation Plan

**Goal:** Add a sliding ivory active-route pill behind `PillNav` items and smooth React `<ViewTransition>` page glides + product morphing.

**Architecture:** Move `<PillNav />` into `layout.tsx` (hidden on `/admin*`) so it persists across route changes and animates a sliding `bg-ivory` capsule using `offsetLeft`/`offsetWidth`. Wrap page bodies in `<ViewTransition>` (`PageTransition`) with anchored `pill-nav` CSS and shared-element product morphing.

**Spec:** `docs/superpowers/specs/2026-12-13-transitions-and-nav-indicator-design.md`

### Task 1: Active route matching helper (`nav-active.ts`)
- [ ] TDD: write `src/lib/nav-active.test.ts` for `/`, `/#brands`, `/#about`, `/shop`, `/shop/[slug]`, `/cart`, `/checkout`, `/account`, `/login`, `/orders/123`, `/admin` → fail → implement `getActiveNavKey` → pass.

### Task 2: Persistent `PillNav` with sliding ivory pill
- [ ] Update `src/components/PillNav.tsx` with `usePathname()`, hash tracking, sliding `bg-ivory` pill behind active text (`transform` + `width`), sleek gold-bordered `Cart` button (solid ivory when active), mobile drawer active highlight, and `viewTransitionName: "pill-nav"`.
- [ ] Render `<PillNav />` once in `src/app/layout.tsx` and remove `<PillNav />` from individual pages.

### Task 3: `<ViewTransition>` page transitions & product morph
- [ ] Add asymmetric exit/enter, anchored `pill-nav`, `morph` blur, and `prefers-reduced-motion` rules in `src/app/globals.css`.
- [ ] Create `src/components/PageTransition.tsx` and wrap public/account pages; add `ViewTransition` shared morph (`product-${slug}`) to `ProductCard` (`morph` enabled where unique) and `src/app/shop/[slug]/page.tsx`.
- [ ] Verify `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and browser visual/transition QA on `http://localhost:3001`.
