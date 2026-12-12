export const FLAT_SHIPPING_IDR = 25000;

export type PricedItem = {
  priceIdr: number;
  qty: number;
};

export function computeTotals(items: PricedItem[]): {
  subtotal: number;
  shipping: number;
  total: number;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.priceIdr)) * Math.max(0, Math.floor(item.qty)),
    0,
  );
  const shipping = subtotal > 0 ? FLAT_SHIPPING_IDR : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function validateCartQty(
  qty: number,
  stock: number,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isInteger(qty) || qty <= 0) {
    return { ok: false, error: "Quantity must be at least 1." };
  }
  if (qty > stock) {
    return { ok: false, error: `Only ${stock} unit(s) available in stock.` };
  }
  return { ok: true };
}
