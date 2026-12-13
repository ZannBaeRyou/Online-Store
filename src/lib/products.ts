import { tagCatalog } from "./catalog-cache";
import { curatedCatalog, type Product } from "./catalog-data";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabasePublicClient } from "./supabase/public";

export type { Product };

export type ProductFilter = {
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
};

type DbRow = {
  id: string;
  slug: string;
  name: string;
  price_idr: number;
  stock: number;
  images: string[];
  specs: Record<string, string>;
  tagline: string;
  featured: boolean;
  active: boolean;
  brand: { name: string; slug: string } | { name: string; slug: string }[] | null;
  category: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

function mapDbRow(row: DbRow): Product {
  const brand = Array.isArray(row.brand) ? row.brand[0] : row.brand;
  const category = Array.isArray(row.category) ? row.category[0] : row.category;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: brand?.name ?? "",
    brandSlug: brand?.slug ?? "",
    category: category?.name ?? "",
    categorySlug: category?.slug ?? "",
    priceIdr: row.price_idr,
    stock: row.stock,
    images: row.images ?? [],
    specs: row.specs ?? {},
    tagline: row.tagline ?? "",
    featured: row.featured,
    active: row.active,
  };
}

async function loadCatalog(): Promise<Product[]> {
  "use cache";
  tagCatalog();
  if (!isSupabaseConfigured()) return curatedCatalog;
  const supabase = createSupabasePublicClient();
  if (!supabase) return curatedCatalog;

  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, price_idr, stock, images, specs, tagline, featured, active, brand:brands(name, slug), category:categories(name, slug)")
    .eq("active", true);

  if (error || !data) return [];
  return (data as unknown as DbRow[]).map(mapDbRow);
}

export async function listProducts(filter: ProductFilter = {}): Promise<Product[]> {
  const catalog = await loadCatalog();
  const brand = filter.brand?.trim().toLowerCase();
  const category = filter.category?.trim().toLowerCase();
  const q = filter.q?.trim().toLowerCase();

  return catalog.filter((p) => {
    if (!p.active) return false;
    if (brand && p.brandSlug !== brand && p.brand.toLowerCase() !== brand) return false;
    if (category && p.categorySlug !== category && p.category.toLowerCase() !== category) return false;
    if (typeof filter.minPrice === "number" && p.priceIdr < filter.minPrice) return false;
    if (typeof filter.maxPrice === "number" && p.priceIdr > filter.maxPrice) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.tagline}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getProduct(slug: string): Promise<Product | null> {
  const catalog = await loadCatalog();
  return catalog.find((p) => p.active && p.slug === slug) ?? null;
}

export async function listBrands(): Promise<{ slug: string; name: string }[]> {
  "use cache";
  tagCatalog();
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data } = await supabase.from("brands").select("slug, name").order("name");
      if (data) return data;
    }
  }
  const map = new Map<string, string>();
  for (const p of curatedCatalog) {
    if (p.active) map.set(p.brandSlug, p.brand);
  }
  return Array.from(map, ([slug, name]) => ({ slug, name }));
}

export async function listCategories(): Promise<{ slug: string; name: string }[]> {
  "use cache";
  tagCatalog();
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data } = await supabase.from("categories").select("slug, name").order("name");
      if (data) return data;
    }
  }
  const map = new Map<string, string>();
  for (const p of curatedCatalog) {
    if (p.active) map.set(p.categorySlug, p.category);
  }
  return Array.from(map, ([slug, name]) => ({ slug, name }));
}
