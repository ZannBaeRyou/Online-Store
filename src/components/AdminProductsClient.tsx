"use client";

import { useState } from "react";
import { formatIDR } from "@/lib/money";

type Option = { id: string; name: string; slug: string };
type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  price_idr: number;
  stock: number;
  images: string[];
  tagline: string;
  featured: boolean;
  active: boolean;
  brand: { id: string; name: string } | null;
  category: { id: string; name: string } | null;
};

export default function AdminProductsClient({
  initialProducts,
  brands,
  categories,
}: {
  initialProducts: AdminProduct[];
  brands: Option[];
  categories: Option[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [priceIdr, setPriceIdr] = useState("2500000");
  const [stock, setStock] = useState("10");
  const [tagline, setTagline] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/products", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatusMsg("Uploading image...");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) {
      setImageUrl(data.url);
      setStatusMsg("Image uploaded.");
    } else {
      setStatusMsg(data.error ?? "Upload failed.");
    }
    setBusy(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        brandId,
        categoryId,
        priceIdr: Number(priceIdr),
        stock: Number(stock),
        tagline,
        images: imageUrl ? [imageUrl] : [],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatusMsg(data.error ?? "Create failed.");
    } else {
      setName("");
      setSlug("");
      setTagline("");
      setImageUrl("");
      setStatusMsg("Product created.");
      await refresh();
    }
    setBusy(false);
  }

  async function updateProduct(id: string, patch: Record<string, unknown>) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) await refresh();
  }

  async function deleteProduct(id: string) {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  return (
    <div className="space-y-12">
      <form
        onSubmit={handleCreate}
        className="grid gap-4 rounded-[2rem] border border-black/10 bg-fog-card/90 p-7 md:grid-cols-3"
      >
        <div className="md:col-span-3">
          <p className="text-xs uppercase tracking-[0.25em] text-gold">Add product</p>
        </div>

        <input
          required
          placeholder="Product name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
        />
        <input
          placeholder="Slug (auto if blank)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
        />
        <input
          placeholder="Tagline"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
        />

        <select
          value={brandId}
          onChange={(e) => setBrandId(e.target.value)}
          className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
        >
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <input
            required
            type="number"
            min={0}
            placeholder="Price IDR"
            value={priceIdr}
            onChange={(e) => setPriceIdr(e.target.value)}
            className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
          />
          <input
            required
            type="number"
            min={0}
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="rounded-2xl border border-black/15 bg-ivory px-4 py-3 text-sm outline-none focus:border-gold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <input
            type="file"
            accept="image/png,image/webp,image/jpeg"
            onChange={handleFileUpload}
            className="text-xs text-stone"
          />
          {imageUrl && <span className="truncate text-xs text-gold-hover">Uploaded ✓</span>}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold disabled:opacity-50"
        >
          {busy ? "Saving..." : "Create product"}
        </button>

        {statusMsg && <p className="text-xs text-gold-hover md:col-span-3">{statusMsg}</p>}
      </form>

      <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-fog-card/90">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/10 bg-black/[0.03] text-xs uppercase tracking-widest text-stone">
            <tr>
              <th className="px-6 py-4">Product</th>
              <th className="px-4 py-4">Price</th>
              <th className="px-4 py-4">Stock</th>
              <th className="px-4 py-4">State</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-6 py-4">
                  <div className="font-medium text-obsidian">{p.name}</div>
                  <div className="text-xs text-stone">
                    {p.brand?.name} · {p.category?.name}
                  </div>
                </td>
                <td className="px-4 py-4">{formatIDR(p.price_idr)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })}
                      className="h-6 w-6 rounded-full border border-black/15 text-xs"
                    >
                      −
                    </button>
                    <span className="w-6 text-center">{p.stock}</span>
                    <button
                      type="button"
                      onClick={() => updateProduct(p.id, { stock: p.stock + 1 })}
                      className="h-6 w-6 rounded-full border border-black/15 text-xs"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { active: !p.active })}
                    className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-wider ${
                      p.active ? "bg-obsidian text-gold" : "bg-black/10 text-stone"
                    }`}
                  >
                    {p.active ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="text-xs uppercase tracking-widest text-stone hover:text-red-700"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
