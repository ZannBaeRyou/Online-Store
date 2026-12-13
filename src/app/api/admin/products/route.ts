import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { invalidateCatalog } from "@/lib/catalog-cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, price_idr, stock, images, specs, tagline, featured, active, brand:brands(id, name, slug), category:categories(id, name, slug)")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: NextRequest) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;

  const body = await request.json().catch(() => ({}));
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const brandId = typeof body.brandId === "string" ? body.brandId : "";
  const categoryId = typeof body.categoryId === "string" ? body.categoryId : "";
  const priceIdr = Number(body.priceIdr);
  const stock = Number(body.stock ?? 0);

  if (!slug || !name || !brandId || !categoryId || !Number.isInteger(priceIdr) || priceIdr < 0) {
    return NextResponse.json({ error: "Invalid product fields" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { data, error } = await supabase
    .from("products")
    .insert({
      slug,
      name,
      brand_id: brandId,
      category_id: categoryId,
      price_idr: priceIdr,
      stock: Math.max(0, Math.floor(stock)),
      images: Array.isArray(body.images) ? body.images : [],
      specs: typeof body.specs === "object" && body.specs ? body.specs : {},
      tagline: typeof body.tagline === "string" ? body.tagline.trim() : "",
      featured: Boolean(body.featured),
      active: body.active !== false,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  invalidateCatalog();
  return NextResponse.json({ ok: true, id: data.id });
}

export async function PATCH(request: NextRequest) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;

  const body = await request.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (typeof body.name === "string") updates.name = body.name.trim();
  if (typeof body.priceIdr === "number" && body.priceIdr >= 0) updates.price_idr = Math.round(body.priceIdr);
  if (typeof body.stock === "number" && body.stock >= 0) updates.stock = Math.floor(body.stock);
  if (typeof body.active === "boolean") updates.active = body.active;
  if (typeof body.featured === "boolean") updates.featured = body.featured;
  if (Array.isArray(body.images)) updates.images = body.images;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { error } = await supabase.from("products").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  invalidateCatalog();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  invalidateCatalog();
  return NextResponse.json({ ok: true });
}
