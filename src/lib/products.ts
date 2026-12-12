import { curatedCatalog, type Product } from "./catalog-data";

export type { Product };

export type ProductFilter = {
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
};

export async function listProducts(filter: ProductFilter = {}): Promise<Product[]> {
  const brand = filter.brand?.trim().toLowerCase();
  const category = filter.category?.trim().toLowerCase();
  const q = filter.q?.trim().toLowerCase();

  return curatedCatalog.filter((p) => {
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
  return curatedCatalog.find((p) => p.active && p.slug === slug) ?? null;
}

export function listBrands(): { slug: string; name: string }[] {
  const map = new Map<string, string>();
  for (const p of curatedCatalog) {
    if (p.active) map.set(p.brandSlug, p.brand);
  }
  return Array.from(map, ([slug, name]) => ({ slug, name }));
}

export function listCategories(): { slug: string; name: string }[] {
  const map = new Map<string, string>();
  for (const p of curatedCatalog) {
    if (p.active) map.set(p.categorySlug, p.category);
  }
  return Array.from(map, ([slug, name]) => ({ slug, name }));
}
