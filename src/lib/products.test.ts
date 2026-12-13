import { describe, expect, it } from "vitest";
import { getProduct, listProducts } from "./products";

describe("products data layer", () => {
  it("lists all active products when no filter is passed", async () => {
    const all = await listProducts({});
    expect(all.length).toBeGreaterThanOrEqual(16);
    expect(all.every((p) => p.active)).toBe(true);
  });

  it("filters by brand and category together", async () => {
    const items = await listProducts({ brand: "razer", category: "mouse" });
    expect(items.length).toBeGreaterThanOrEqual(1);
    expect(items.every((p) => p.brandSlug === "razer" && p.categorySlug === "mouse")).toBe(true);
  });

  it("filters by minPrice and maxPrice", async () => {
    const items = await listProducts({ minPrice: 2000000, maxPrice: 4000000 });
    expect(items.length).toBeGreaterThanOrEqual(1);
    expect(items.every((p) => p.priceIdr >= 2000000 && p.priceIdr <= 4000000)).toBe(true);
  });

  it("filters by search query q case-insensitively", async () => {
    const items = await listProducts({ q: "superlight" });
    expect(items.some((p) => p.slug === "logitech-g-pro-x-superlight-2")).toBe(true);
  });

  it("returns product by slug and null for unknown slug", async () => {
    const found = await getProduct("logitech-g-pro-x-superlight-2");
    expect(found).not.toBeNull();
    expect(found?.brand).toBe("Logitech G");

    const missing = await getProduct("non-existent-gear-999");
    expect(missing).toBeNull();
  });

  it("includes expanded categories (microphone, iem) and new brands", async () => {
    const all = await listProducts({});
    expect(all.length).toBeGreaterThanOrEqual(48);

    const mics = await listProducts({ category: "microphone" });
    expect(mics.length).toBeGreaterThanOrEqual(5);

    const iems = await listProducts({ category: "iem" });
    expect(iems.length).toBeGreaterThanOrEqual(5);

    const zowie = await listProducts({ brand: "zowie" });
    expect(zowie.length).toBeGreaterThanOrEqual(3);
  });
});
