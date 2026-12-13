export type CartSummaryInput = {
  qty: number;
  product:
    | { price_idr: number; active: boolean }
    | { price_idr: number; active: boolean }[]
    | null;
};

export type OrderSummaryInput = {
  id: string;
  status: string;
  total_idr: number;
  created_at: string;
  order_items?:
    | {
        qty: number;
        product: { name: string } | { name: string }[] | null;
      }[]
    | null;
};

export type RecentOrderPreview = {
  id: string;
  shortId: string;
  status: string;
  totalIdr: number;
  shortDate: string;
  headline: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function unwrapFirst<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

/** Formats a UTC ISO timestamp as "13 Dec 2026" deterministically across server/client. */
export function formatShortUtcDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "2026";
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Builds a clean 2-letter monogram for the digital FZN. PASS card. */
export function formatInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "FZ";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase().padEnd(2, "Z");
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/** Aggregates active cart quantity and subtotal IDR. */
export function summarizeCartItems(rows: CartSummaryInput[]): {
  itemCount: number;
  subtotalIdr: number;
} {
  let itemCount = 0;
  let subtotalIdr = 0;
  for (const row of rows) {
    const prod = unwrapFirst(row.product);
    if (!prod || !prod.active) continue;
    itemCount += row.qty;
    subtotalIdr += prod.price_idr * row.qty;
  }
  return { itemCount, subtotalIdr };
}

/** Aggregates order totals, demo spend (paid + shipped), and up to 3 recent previews. */
export function summarizeAccountOrders(orders: OrderSummaryInput[]): {
  totalOrders: number;
  pendingCount: number;
  paidCount: number;
  demoSpendIdr: number;
  recent: RecentOrderPreview[];
} {
  let pendingCount = 0;
  let paidCount = 0;
  let demoSpendIdr = 0;

  for (const o of orders) {
    if (o.status === "pending") pendingCount += 1;
    if (o.status === "paid" || o.status === "shipped") {
      paidCount += 1;
      demoSpendIdr += o.total_idr;
    }
  }

  const recent: RecentOrderPreview[] = orders.slice(0, 3).map((o) => {
    const items = o.order_items ?? [];
    const firstProd = unwrapFirst(items[0]?.product);
    const firstName = firstProd?.name ?? `Order #${o.id.slice(0, 8)}`;
    const extraCount = items.length > 1 ? items.length - 1 : 0;
    const headline = extraCount > 0 ? `${firstName} + ${extraCount} more` : firstName;

    return {
      id: o.id,
      shortId: o.id.slice(0, 8),
      status: o.status,
      totalIdr: o.total_idr,
      shortDate: formatShortUtcDate(o.created_at),
      headline,
    };
  });

  return {
    totalOrders: orders.length,
    pendingCount,
    paidCount,
    demoSpendIdr,
    recent,
  };
}

/** Formats saved profile JSONB address into a concise single-line preview. */
export function formatAccountAddress(address: unknown): string {
  if (!address || typeof address !== "object") return "Set during next checkout";
  const a = address as Record<string, unknown>;
  const parts = [a.street, a.city, a.postal]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());
  return parts.length > 0 ? parts.join(", ") : "Set during next checkout";
}

/** Maps Supabase auth provider key to a readable credential label. */
export function formatAuthProvider(provider: unknown): string {
  switch (provider) {
    case "google":
      return "Google OAuth";
    case "facebook":
      return "Facebook Login";
    case "phone":
      return "Phone OTP";
    default:
      return "Email & Password";
  }
}
