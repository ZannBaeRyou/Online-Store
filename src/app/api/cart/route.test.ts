import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  getUser: vi.fn().mockResolvedValue(null),
  createSupabaseServerClient: vi.fn().mockResolvedValue(null),
}));

import { GET, POST } from "./route";

describe("/api/cart unauthenticated", () => {
  it("GET returns 401 when not logged in", async () => {
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("POST returns 401 when not logged in", async () => {
    const req = new NextRequest("http://localhost:3001/api/cart", {
      method: "POST",
      body: JSON.stringify({ productId: "prod-01", qty: 1 }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});
