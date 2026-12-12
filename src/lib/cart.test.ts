import { describe, expect, it } from "vitest";
import { computeTotals, validateCartQty } from "./cart";

describe("cart logic", () => {
  it("computes subtotal, fixed 25000 shipping, and total", () => {
    const totals = computeTotals([
      { priceIdr: 2499000, qty: 1 },
      { priceIdr: 699000, qty: 2 },
    ]);
    expect(totals).toEqual({
      subtotal: 3897000,
      shipping: 25000,
      total: 3922000,
    });
  });

  it("returns zero shipping when cart is empty", () => {
    expect(computeTotals([])).toEqual({ subtotal: 0, shipping: 0, total: 0 });
  });

  it("rejects qty <= 0 or qty > stock", () => {
    expect(validateCartQty(0, 5).ok).toBe(false);
    expect(validateCartQty(-1, 5).ok).toBe(false);
    expect(validateCartQty(6, 5).ok).toBe(false);
    expect(validateCartQty(3, 5).ok).toBe(true);
  });
});
