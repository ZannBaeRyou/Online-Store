import { redirect } from "next/navigation";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import SmoothScroll from "@/components/SmoothScroll";
import { formatIDR } from "@/lib/money";
import { createSupabaseServerClient, getUser, isAdminUser } from "@/lib/supabase/server";

async function AdminDashboardBody() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  const isAdmin = await isAdminUser(user.id);
  if (!isAdmin) redirect("/");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return <p className="text-sm text-stone">Database not configured.</p>;

  const [{ data: orders }, { data: orderItems }, { data: products }] = await Promise.all([
    supabase.from("orders").select("id, status, total_idr, created_at"),
    supabase
      .from("order_items")
      .select("qty, product:products(name), order:orders!inner(status)")
      .in("order.status", ["paid", "shipped"]),
    supabase.from("products").select("id, name, stock").order("stock", { ascending: true }).limit(5),
  ]);

  const allOrders = orders ?? [];
  const testRevenue = allOrders
    .filter((o) => o.status === "paid" || o.status === "shipped")
    .reduce((sum, o) => sum + o.total_idr, 0);

  const byStatus = allOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const productTotals = new Map<string, number>();
  for (const row of (orderItems ?? []) as unknown as {
    qty: number;
    product: { name: string } | { name: string }[] | null;
  }[]) {
    const p = Array.isArray(row.product) ? row.product[0] : row.product;
    if (p?.name) {
      productTotals.set(p.name, (productTotals.get(p.name) ?? 0) + row.qty);
    }
  }
  const topProducts = Array.from(productTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-[2rem] bg-obsidian p-7 text-white">
          <p className="text-xs uppercase tracking-[0.25em] text-gold">Simulated revenue</p>
          <p className="mt-3 text-3xl font-medium">{formatIDR(testRevenue)}</p>
          <p className="mt-2 text-xs text-white/50">Paid & shipped demo orders</p>
        </div>

        <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-7">
          <p className="text-xs uppercase tracking-[0.25em] text-stone">Orders by status</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["pending", "paid", "shipped", "failed", "cancelled"].map((s) => (
              <span
                key={s}
                className="rounded-full border border-black/10 bg-ivory px-3.5 py-1.5 text-xs text-obsidian"
              >
                {s}: <strong>{byStatus[s] ?? 0}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-7">
          <p className="text-xs uppercase tracking-[0.25em] text-stone">Total orders</p>
          <p className="mt-3 text-4xl font-light text-obsidian">{allOrders.length}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-7">
          <h2 className="text-xs uppercase tracking-[0.25em] text-stone">Top selling hardware</h2>
          {topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-stone">No paid items recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-black/10 text-sm">
              {topProducts.map(([name, qty]) => (
                <li key={name} className="flex justify-between py-3">
                  <span className="font-medium text-obsidian">{name}</span>
                  <span className="text-stone">{qty} sold</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[2rem] border border-black/10 bg-fog-card/90 p-7">
          <h2 className="text-xs uppercase tracking-[0.25em] text-stone">Lowest stock watchlist</h2>
          <ul className="mt-4 divide-y divide-black/10 text-sm">
            {(products ?? []).map((p) => (
              <li key={p.id} className="flex justify-between py-3">
                <span className="font-medium text-obsidian">{p.name}</span>
                <span className={p.stock <= 5 ? "font-medium text-gold-hover" : "text-stone"}>
                  {p.stock} left
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <PageTransition>
      <SmoothScroll />
      <main className="fog-surface min-h-screen bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-3xl font-medium tracking-tight text-obsidian">Overview</h1>
          <Suspense fallback={<div className="h-64 rounded-[2rem] bg-black/5" />}>
            <AdminDashboardBody />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}
