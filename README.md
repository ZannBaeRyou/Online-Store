# FZN — Refined Gaming Hardware Store (Portfolio)

Monochrome + dark-gold editorial e-commerce demo for flagship gaming hardware (Logitech G, Razer, SteelSeries, ASUS ROG, Wooting, Sony), built with Next.js App Router, TypeScript, Tailwind CSS, GSAP + Lenis, and Supabase.

> **Portfolio Disclaimer:** FZN is a non-commercial portfolio demonstration by Fauzan. Payments run through a pluggable simulated `DemoProvider` (no real money moves). Product names and studio imagery belong to their respective brands (see `docs/image-credits.md`).

## Stack
- **Frontend & API:** Next.js 16 (App Router, TypeScript, Turbopack), Tailwind CSS, GSAP ScrollTrigger + Lenis
- **Database, Auth & Storage:** Supabase (Postgres + RLS, Google / Facebook / Phone OTP auth, `product-images` bucket)
- **Payments:** Pluggable `PaymentProvider` (`src/lib/payments/types.ts`) with HMAC-signed `demoProvider` (`src/lib/payments/demo.ts`); real gateway integration deferred cleanly to one adapter file.

## Local Setup

1. **Install & configure env**
   ```bash
   cp .env.example .env.local
   ```
   Fill `.env.local` with your Supabase project credentials (`Project Settings -> API`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose publicly)
   - `PAYMENT_WEBHOOK_SECRET` (any long random string)

2. **Apply database schema, RLS & seed data**
   Open **Supabase -> SQL Editor**, then run in order:
   1. `supabase/migrations/0001_init.sql`
   2. `supabase/seed.sql`

3. **Configure Auth providers (Supabase -> Authentication -> Providers)**
   - **Google:** Add Google OAuth Client ID/Secret; callback URL is `<SITE_URL>/auth/callback`.
   - **Facebook:** Add Facebook App ID/Secret. Note: Facebook Login only allows configured **Tester accounts** until Facebook App Review is approved.
   - **Phone OTP:** Enable Phone provider with Twilio (trial or paid; SMS carries per-message cost). `/api/auth/otp` enforces IP and per-phone rate limits.

4. **Promote an Admin user**
   After signing up once, promote your account in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where id = '<YOUR_USER_UUID>';
   ```
   Access the console at `/admin`. Non-admins are blocked by both `src/proxy.ts`, API route checks, and Postgres RLS.

5. **Run locally**
   ```bash
   npm run dev
   npm test
   npm run lint
   npm run build
   ```
