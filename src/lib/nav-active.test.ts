import { describe, expect, it } from "vitest";
import { getActiveNavKey } from "./nav-active";

describe("getActiveNavKey", () => {
  it("matches home and home hash sections", () => {
    expect(getActiveNavKey("/")).toBe("home");
    expect(getActiveNavKey("/", "#brands")).toBe("brands");
    expect(getActiveNavKey("/", "#about")).toBe("about");
  });

  it("matches shop and product detail routes", () => {
    expect(getActiveNavKey("/shop")).toBe("shop");
    expect(getActiveNavKey("/shop/wooting-80he")).toBe("shop");
  });

  it("matches account, login, orders, and pay routes", () => {
    expect(getActiveNavKey("/account")).toBe("account");
    expect(getActiveNavKey("/login")).toBe("account");
    expect(getActiveNavKey("/orders")).toBe("account");
    expect(getActiveNavKey("/orders/ord-1")).toBe("account");
    expect(getActiveNavKey("/pay/demo/ord-1")).toBe("account");
  });

  it("matches cart and checkout routes", () => {
    expect(getActiveNavKey("/cart")).toBe("cart");
    expect(getActiveNavKey("/checkout")).toBe("cart");
  });

  it("returns null on admin routes", () => {
    expect(getActiveNavKey("/admin")).toBeNull();
    expect(getActiveNavKey("/admin/products")).toBeNull();
  });
});
