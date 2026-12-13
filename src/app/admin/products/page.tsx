import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminProductsClient from "@/components/AdminProductsClient";
import PageTransition from "@/components/PageTransition";
import SmoothScroll from "@/components/SmoothScroll";
import { createSupabaseServerClient, getUser, isAdminUser } from "@/lib/supabase/server";

async function AdminProductsBody() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin/products");
  if (!(await isAdminUser(user.id))) redirect("/");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return <p className="text-sm text-stone">Database not configured.</p>;

  const [{ data: products }, { data: brands }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, slug, name, price_idr, stock, images, tagline, featured, active, brand:brands(id, name), category:categories(id, name)")
      .order("created_at", { ascending: false }),
    supabase.from("brands").select("id, name, slug").order("name"),
    supabase.from("categories").select("id, name, slug").order("name"),
  ]);

  type RawProd = {
    id: string;
    slug: string;
    name: string;
    price_idr: number;
    stock: number;
    images: string[];
    tagline: string;
    featured: boolean;
    active: boolean;
    brand: { id: string; name: string } | { id: string; name: string }[] | null;
    category: { id: string; name: string } | { id: string; name: string }[] | null;
  };

  const normalized = ((products ?? []) as unknown as RawProd[]).map((p) => ({
    ...p,
    brand: Array.isArray(p.brand) ? p.brand[0] ?? null : p.brand,
    category: Array.isArray(p.category) ? p.category[0] ?? null : p.category,
  }));

  return (
    <AdminProductsClient
      initialProducts={normalized}
      brands={brands ?? []}
      categories={categories ?? []}
    />
  );
}

export default function AdminProductsPage() {
  return (
    <PageTransition>
      <SmoothScroll />
      <main className="fog-surface min-h-screen bg-ivory px-6 py-14 md:px-14">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-3xl font-medium tracking-tight text-obsidian">Products</h1>
          <Suspense fallback={<div className="h-64 rounded-[2rem] bg-black/5" />}>
            <AdminProductsBody />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}
