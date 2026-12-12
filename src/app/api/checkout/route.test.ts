import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUserMock = vi.fn();
const orderInsertMock = vi.fn();
const itemsInsertMock = vi.fn().mockResolvedValue({ error: null });

vi.mock("@/lib/supabase/server", () => ({
  getUser: () => getUserMock(),
  createSupabaseServerClient: async () => ({
    from: (table: string) => {
      if (table === "cart_items") {
        return {
          select: () => ({
            eq: async () => ({
              data: [
                {
                  qty: 2,
                  product: {
                    id: "prod-1",
                    price_idr: 1500000,
                    stock: 5,
                    active: true,
                    name: "Viper V3 Pro",
                  },
                },
              ],
              error: null,
            }),
          }),
        };
      }
      if (table === "orders") {
        return {
          insert: (row: unknown) => {
            orderInsertMock(row);
            return {
              select: () => ({
                single: async () => ({ data: { id: "ord-999", total_idr: 3025000 }, error: null }),
              }),
            };
          },
        };
      }
      if (table === "order_items") {
        return { insert: itemsInsertMock };
      }
      return {};
    },
  }),
}));

import { POST } from "./route";

describe("/api/checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    getUserMock.mockResolvedValueOnce(null);
    const req = new NextRequest("http://localhost:3001/api/checkout", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("recomputes totals from DB prices and ignores client-supplied totalIdr", async () => {
    getUserMock.mockResolvedValueOnce({ id: "usr-1" });
    const req = new NextRequest("http://localhost:3001/api/checkout", {
      method: "POST",
      body: JSON.stringify({
        totalIdr: 1,
        priceIdr: 1,
        address: {
          fullName: "Fauzan",
          phone: "+6281234567890",
          street: "Jl. Sudirman 10",
          city: "Jakarta",
          postalCode: "10220",
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.redirectUrl).toBe("/pay/demo/ord-999");

    // 2 * 1,500,000 + 25,000 flat shipping = 3,025,000 (NOT 1!)
    expect(orderInsertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "usr-1",
        subtotal_idr: 3000000,
        shipping_idr: 25000,
        total_idr: 3025000,
        status: "pending",
      }),
    );
  });
});
