import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUserMock = vi.fn();
const isAdminMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getUser: () => getUserMock(),
  isAdminUser: (uid: string) => isAdminMock(uid),
  createSupabaseServerClient: vi.fn().mockResolvedValue(null),
}));

import { GET as getAdminOrders, PATCH as patchAdminOrder } from "./orders/route";
import { POST as postAdminProduct } from "./products/route";

describe("admin API guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    getUserMock.mockResolvedValueOnce(null);
    const res = await getAdminOrders();
    expect(res.status).toBe(401);
  });

  it("returns 403 when authenticated customer is not admin", async () => {
    getUserMock.mockResolvedValueOnce({ id: "cust-1" });
    isAdminMock.mockResolvedValueOnce(false);

    const req = new NextRequest("http://localhost:3001/api/admin/products", {
      method: "POST",
      body: JSON.stringify({ name: "Test" }),
    });
    const res = await postAdminProduct(req);
    expect(res.status).toBe(403);
  });

  it("returns 403 on order status PATCH for non-admin", async () => {
    getUserMock.mockResolvedValueOnce({ id: "cust-1" });
    isAdminMock.mockResolvedValueOnce(false);

    const req = new NextRequest("http://localhost:3001/api/admin/orders", {
      method: "PATCH",
      body: JSON.stringify({ orderId: "ord-1", status: "shipped" }),
    });
    const res = await patchAdminOrder(req);
    expect(res.status).toBe(403);
  });
});
