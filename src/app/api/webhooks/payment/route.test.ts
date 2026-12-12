import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rpcMock = vi.fn();
const updateEqMock = vi.fn().mockResolvedValue({ error: null });
const updateMock = vi.fn(() => ({ eq: vi.fn(() => ({ eq: updateEqMock })) }));
const deleteMock = vi.fn();
const singleMock = vi.fn();

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => ({
    rpc: rpcMock,
    from: (table: string) => {
      if (table === "orders") {
        return {
          select: () => ({ eq: () => ({ single: singleMock }) }),
          update: updateMock,
        };
      }
      if (table === "cart_items") {
        return { delete: deleteMock };
      }
      return {};
    },
  }),
}));

import { demoProvider } from "@/lib/payments/demo";
import { POST } from "./route";

describe("/api/webhooks/payment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when signature is invalid and makes no DB changes", async () => {
    const req = new NextRequest("http://localhost:3001/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({
        orderId: "ord-1",
        status: "paid",
        amount: 500000,
        signature: "invalid",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(rpcMock).not.toHaveBeenCalled();
  });

  it("calls reserve_stock on valid paid webhook without wiping cart externally on replay", async () => {
    singleMock.mockResolvedValue({ data: { id: "ord-1", user_id: "usr-1", total_idr: 500000 } });
    rpcMock.mockResolvedValue({ data: true, error: null });

    const signature = demoProvider.signWebhook({ orderId: "ord-1", status: "paid", amount: 500000 });
    const req1 = new NextRequest("http://localhost:3001/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({ orderId: "ord-1", status: "paid", amount: 500000, signature }),
    });
    const req2 = new NextRequest("http://localhost:3001/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({ orderId: "ord-1", status: "paid", amount: 500000, signature }),
    });

    expect((await POST(req1)).status).toBe(200);
    expect((await POST(req2)).status).toBe(200);
    expect(rpcMock).toHaveBeenCalledWith("reserve_stock", { p_order: "ord-1" });
    expect(deleteMock).not.toHaveBeenCalled();
  });

  it("returns 409 when reserve_stock fails due to insufficient stock", async () => {
    singleMock.mockResolvedValueOnce({ data: { id: "ord-2", user_id: "usr-1", total_idr: 500000 } });
    rpcMock.mockResolvedValueOnce({ data: false, error: null });

    const signature = demoProvider.signWebhook({ orderId: "ord-2", status: "paid", amount: 500000 });
    const req = new NextRequest("http://localhost:3001/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({ orderId: "ord-2", status: "paid", amount: 500000, signature }),
    });

    const res = await POST(req);
    expect(res.status).toBe(409);
  });
});
