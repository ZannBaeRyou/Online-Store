import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUserMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getUser: () => getUserMock(),
  createSupabaseServerClient: vi.fn().mockResolvedValue(null),
}));

import { GET, PATCH, POST } from "./route";

describe("/api/cart", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET returns 401 when not logged in", async () => {
    getUserMock.mockResolvedValueOnce(null);
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("POST returns 401 when not logged in", async () => {
    getUserMock.mockResolvedValueOnce(null);
    const req = new NextRequest("http://localhost:3001/api/cart", {
      method: "POST",
      body: JSON.stringify({ productId: "prod-01", qty: 1 }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("POST rejects non-positive qty with 400", async () => {
    getUserMock.mockResolvedValueOnce({ id: "usr-1" });
    const req = new NextRequest("http://localhost:3001/api/cart", {
      method: "POST",
      body: JSON.stringify({ productId: "prod-01", qty: -1 }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("PATCH rejects null/non-numeric qty with 400 instead of coercing to 0", async () => {
    getUserMock.mockResolvedValueOnce({ id: "usr-1" });
    const req = new NextRequest("http://localhost:3001/api/cart", {
      method: "PATCH",
      body: JSON.stringify({ productId: "prod-01", qty: null }),
    });
    const res = await PATCH(req);
    expect(res.status).toBe(400);
  });
});
