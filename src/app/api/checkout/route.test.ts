import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUserMock = vi.fn();
const rpcMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getUser: () => getUserMock(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => ({
    rpc: rpcMock,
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

  it("delegates order creation and pricing solely to create_order_from_cart RPC ignoring client totals", async () => {
    getUserMock.mockResolvedValueOnce({ id: "usr-1" });
    rpcMock.mockResolvedValueOnce({
      data: [{ order_id: "ord-999", total_idr: 3025000 }],
      error: null,
    });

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

    expect(rpcMock).toHaveBeenCalledWith("create_order_from_cart", {
      p_user: "usr-1",
      p_address: {
        fullName: "Fauzan",
        phone: "+6281234567890",
        street: "Jl. Sudirman 10",
        city: "Jakarta",
        postalCode: "10220",
      },
    });
  });
});
