import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUserMock = vi.fn();

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getUser: getUserMock },
    from: () => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "customer" } }),
        }),
      }),
    }),
  }),
}));

import { proxy } from "./proxy";

describe("proxy route gating", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("skips Supabase auth round-trip on public routes like / and /shop", async () => {
    const resHome = await proxy(new NextRequest("http://localhost:3001/"));
    const resShop = await proxy(new NextRequest("http://localhost:3001/shop"));

    expect(resHome.status).toBe(200);
    expect(resShop.status).toBe(200);
    expect(getUserMock).not.toHaveBeenCalled();
  });

  it("blocks unauthenticated /api/admin with 401 and redirects /admin to /login", async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });

    const apiRes = await proxy(new NextRequest("http://localhost:3001/api/admin/orders"));
    const pageRes = await proxy(new NextRequest("http://localhost:3001/admin"));

    expect(apiRes.status).toBe(401);
    expect(pageRes.status).toBe(307);
    expect(pageRes.headers.get("location")).toContain("/login?next=%2Fadmin");
  });
});
