import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminOrdersClient from "@/components/AdminOrdersClient";
import PageTransition from "@/components/PageTransition";
import SmoothScroll from "@/components/SmoothScroll";
import { createSupabaseServerClient, getUser, isAdminUser } from "@/lib/supabase/server";

async function AdminOrdersBody() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/orders");
  if (!(await isAdminUser(user.id))) redirect("/");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return <p className="text-sm text-stone">Database not configured.</p>;

  const { data } = await supabase
    .from("orders")
    .select("id, status, total_idr, created_at, shipping_address")
    .order("created_at", { ascending: false });

  return <AdminOrdersClient initialOrders={data ?? []} />;
}

export default function AdminOrdersPage() {
  return (
    <PageTransition>
      <SmoothScroll />
      <main className="fog-surface min-h-screen bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-3xl font-medium tracking-tight text-obsidian">Orders</h1>
          <Suspense fallback={<div className="h-64 rounded-[2rem] bg-black/5" />}>
            <AdminOrdersBody />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}
