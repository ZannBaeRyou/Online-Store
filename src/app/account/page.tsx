import Link from "next/link";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import SignOutButton from "@/components/SignOutButton";
import {
  formatAccountAddress,
  formatAuthProvider,
  formatInitials,
  summarizeAccountOrders,
  summarizeCartItems,
  type CartSummaryInput,
  type OrderSummaryInput,
} from "@/lib/account-summary";
import { formatIDR } from "@/lib/money";
import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

const BARCODE_BG =
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.72) 0 2px, transparent 2px 5px, rgba(255,255,255,0.38) 5px 6px, transparent 6px 10px)";

function statusBadgeClasses(status: string): string {
  if (status === "paid" || status === "shipped") {
    return "bg-obsidian text-gold";
  }
  if (status === "failed" || status === "cancelled") {
    return "border border-red-700/30 bg-red-700/10 text-red-800";
  }
  return "border border-black/15 text-stone";
}

async function AccountBody() {
  const user = await requireUser("/account");
  const supabase = await createSupabaseServerClient();

  const [profileRes, cartRes, ordersRes] = supabase
    ? await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone, role, address, created_at")
          .eq("id", user.id)
          .single(),
        supabase
          .from("cart_items")
          .select("qty, product:products(price_idr, active)")
          .eq("user_id", user.id),
        supabase
          .from("orders")
          .select("id, status, total_idr, created_at, order_items(qty, product:products(name))")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ])
    : [{ data: null }, { data: null }, { data: null }];

  const profile = profileRes.data;
  const isAdmin = profile?.role === "admin";
  const displayName =
    profile?.full_name || user.email?.split("@")[0] || profile?.phone || user.phone || "FZN Member";
  const contactLine = user.email ?? profile?.phone ?? user.phone ?? user.id;
  const authLabel = formatAuthProvider(user.app_metadata?.provider);
  const initials = formatInitials(displayName);

  const createdRaw = profile?.created_at ?? user.created_at ?? "2026-01-01T00:00:00Z";
  const parsedDate = new Date(createdRaw);
  const memberYear = Number.isNaN(parsedDate.getTime()) ? 2026 : parsedDate.getUTCFullYear();
  const serialCode = `FZN-${memberYear}-${user.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

  const cart = summarizeCartItems((cartRes.data ?? []) as unknown as CartSummaryInput[]);
  const orders = summarizeAccountOrders((ordersRes.data ?? []) as unknown as OrderSummaryInput[]);
  const savedAddress = formatAccountAddress(profile?.address);

  return (
    <>
      <section className="bg-obsidian px-6 pb-20 pt-36 text-white md:px-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-xs uppercase tracking-[0.35em] text-gold">Member dossier</p>
              <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-0.5 text-[10px] font-medium uppercase tracking-widest text-gold">
                {profile?.role ?? "customer"}
              </span>
            </div>
            <h1 className="mt-3 text-4xl font-medium tracking-tight md:text-5xl">
              Welcome back, {displayName}.
            </h1>
            <p className="mt-2 font-mono text-xs text-white/55">
              {contactLine} · {authLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="rounded-full border border-gold/50 bg-gold/15 px-5 py-2.5 text-[11px] font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold"
              >
                Admin console ↗
              </Link>
            )}
            <SignOutButton variant="dark" />
          </div>
        </div>
      </section>

      <main className="fog-surface relative -mt-8 rounded-t-[2.5rem] bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-12">
          {/* Tile 1: Digital FZN. PASS (Polestar + Apple Wallet) */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-obsidian p-7 text-white shadow-xl lg:col-span-5">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gold/15 blur-2xl" />
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.25em]">
                FZN<span className="text-gold">.</span> PASS
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[10px] uppercase tracking-widest text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Active
              </span>
            </div>

            <div className="relative z-10 my-8 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-charcoal text-xl font-medium tracking-wider text-gold">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xl font-medium tracking-tight">{displayName}</div>
                <div className="mt-1 font-mono text-xs text-white/50">{serialCode}</div>
              </div>
            </div>

            <div className="relative z-10 space-y-3 border-t border-white/10 pt-5">
              <div className="h-6 w-full rounded opacity-80" style={{ backgroundImage: BARCODE_BG }} />
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-white/45">
                <span>Member since {memberYear}</span>
                <span>IDR · Verified</span>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: 3 Live Metrics + Recent Orders */}
          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
            <Link
              href="/cart"
              className="group flex flex-col justify-between rounded-[1.75rem] border border-black/10 bg-fog-card/90 p-6 transition-colors hover:border-gold"
            >
              <span className="text-[11px] uppercase tracking-[0.22em] text-stone">Active cart</span>
              <div className="my-4">
                <div className="text-4xl font-light tracking-tight text-obsidian">
                  {String(cart.itemCount).padStart(2, "0")}
                </div>
                <div className="mt-1 text-xs text-stone">
                  {cart.itemCount > 0 ? formatIDR(cart.subtotalIdr) : "Bag is empty"}
                </div>
              </div>
              <span className="text-[11px] font-medium uppercase tracking-widest text-obsidian transition-colors group-hover:text-gold-hover">
                Open bag →
              </span>
            </Link>

            <Link
              href="/orders"
              className="group flex flex-col justify-between rounded-[1.75rem] border border-black/10 bg-fog-card/90 p-6 transition-colors hover:border-gold"
            >
              <span className="text-[11px] uppercase tracking-[0.22em] text-stone">Total orders</span>
              <div className="my-4">
                <div className="text-4xl font-light tracking-tight text-obsidian">
                  {String(orders.totalOrders).padStart(2, "0")}
                </div>
                <div className="mt-1 text-xs text-stone">
                  {orders.pendingCount} pending · {orders.paidCount} paid
                </div>
              </div>
              <span className="text-[11px] font-medium uppercase tracking-widest text-obsidian transition-colors group-hover:text-gold-hover">
                All orders →
              </span>
            </Link>

            <div className="flex flex-col justify-between rounded-[1.75rem] border border-black/10 bg-fog-card/90 p-6">
              <span className="text-[11px] uppercase tracking-[0.22em] text-stone">Demo spend</span>
              <div className="my-4">
                <div className="text-2xl font-medium tracking-tight text-obsidian">
                  {formatIDR(orders.demoSpendIdr)}
                </div>
                <div className="mt-1 text-xs text-stone">Paid &amp; shipped</div>
              </div>
              <span className="text-[11px] font-medium uppercase tracking-widest text-gold-hover">
                {isAdmin ? "Studio admin" : "Studio member"}
              </span>
            </div>

            {/* Recent Orders Feed */}
            <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-6 sm:col-span-3">
              <div className="flex items-center justify-between border-b border-black/10 pb-3.5">
                <h2 className="text-xs uppercase tracking-[0.25em] text-stone">Recent orders</h2>
                <Link
                  href="/orders"
                  className="text-xs font-medium text-obsidian underline-offset-4 hover:text-gold-hover hover:underline"
                >
                  View history →
                </Link>
              </div>

              {orders.recent.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                  <p className="text-sm text-stone">No hardware orders recorded yet.</p>
                  <Link
                    href="/shop"
                    className="rounded-full bg-obsidian px-5 py-2.5 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold"
                  >
                    Explore catalog
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {orders.recent.map((o) => (
                    <Link
                      key={o.id}
                      href={`/orders/${o.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-ivory px-4 py-3 transition-colors hover:border-gold"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-obsidian">{o.headline}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-stone">
                          #{o.shortId} · {o.shortDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-obsidian">
                          {formatIDR(o.totalIdr)}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-widest ${statusBadgeClasses(o.status)}`}
                        >
                          {o.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Strip: Identity & Shipping Preferences */}
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] border border-black/10 bg-fog-card/90 px-7 py-5 lg:col-span-12">
            <div className="flex flex-wrap items-center gap-6 text-xs md:gap-8">
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-stone">Auth method</div>
                <div className="mt-1 font-medium text-obsidian">{authLabel}</div>
              </div>
              <div className="hidden h-7 w-px bg-black/10 sm:block" />
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-stone">Currency</div>
                <div className="mt-1 font-medium text-obsidian">IDR (Rupiah)</div>
              </div>
              <div className="hidden h-7 w-px bg-black/10 sm:block" />
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-stone">Default address</div>
                <div className="mt-1 text-stone">{savedAddress}</div>
              </div>
            </div>

            <Link
              href="/shop"
              className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold"
            >
              Continue shopping →
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

function AccountSkeleton() {
  return (
    <>
      <section className="bg-obsidian px-6 pb-20 pt-36 text-white md:px-14">
        <div className="mx-auto max-w-6xl space-y-3">
          <div className="h-3 w-28 animate-pulse rounded-full bg-gold/30" />
          <div className="h-10 w-64 animate-pulse rounded-full bg-white/10" />
          <div className="h-3 w-48 animate-pulse rounded-full bg-white/10" />
        </div>
      </section>
      <main className="fog-surface relative -mt-8 rounded-t-[2.5rem] bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-[2rem] bg-obsidian/90 lg:col-span-5" />
          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
            <div className="h-36 animate-pulse rounded-[1.75rem] bg-fog-card/90" />
            <div className="h-36 animate-pulse rounded-[1.75rem] bg-fog-card/90" />
            <div className="h-36 animate-pulse rounded-[1.75rem] bg-fog-card/90" />
            <div className="h-32 animate-pulse rounded-[2rem] bg-fog-card/90 sm:col-span-3" />
          </div>
          <div className="h-20 animate-pulse rounded-[2rem] bg-fog-card/90 lg:col-span-12" />
        </div>
      </main>
    </>
  );
}

export default function AccountPage() {
  return (
    <PageTransition>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountBody />
      </Suspense>
      <footer className="bg-obsidian px-6 py-10 text-center text-xs text-white/45 md:px-14">
        FZN is a portfolio demo — not a real store. Payments are simulated.
      </footer>
    </PageTransition>
  );
}
