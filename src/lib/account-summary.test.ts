import { describe, expect, it } from "vitest";
import {
  formatAccountAddress,
  formatInitials,
  summarizeAccountOrders,
  summarizeCartItems,
} from "./account-summary";

describe("account summary helpers", () => {
  it("builds 2-letter monogram initials cleanly", () => {
    expect(formatInitials("Fauzan Ayub")).toBe("FA");
    expect(formatInitials("Fauzan")).toBe("FA");
    expect(formatInitials("  ")).toBe("FZ");
  });

  it("summarizes active cart count and subtotal while ignoring inactive products", () => {
    const res = summarizeCartItems([
      { qty: 2, product: { price_idr: 2500000, active: true } },
      { qty: 1, product: { price_idr: 999000, active: false } },
      { qty: 1, product: [{ price_idr: 1500000, active: true }] },
    ]);
    expect(res).toEqual({ itemCount: 3, subtotalIdr: 6500000 });
  });

  it("summarizes orders, demo spend (paid + shipped only), and recent labels", () => {
    const res = summarizeAccountOrders([
      {
        id: "a4f19c20-1111-2222-3333-444455556666",
        status: "paid",
        total_idr: 6223000,
        created_at: "2026-12-13T04:00:00.000Z",
        order_items: [
          { qty: 1, product: { name: "G PRO X SUPERLIGHT 2" } },
          { qty: 1, product: { name: "Wooting 80HE" } },
        ],
      },
      {
        id: "91c08b11-1111-2222-3333-444455556666",
        status: "pending",
        total_idr: 2724000,
        created_at: "2026-12-12T04:00:00.000Z",
        order_items: [{ qty: 1, product: { name: "Wave:3 Studio USB" } }],
      },
    ]);

    expect(res.totalOrders).toBe(2);
    expect(res.pendingCount).toBe(1);
    expect(res.paidCount).toBe(1);
    expect(res.demoSpendIdr).toBe(6223000);
    expect(res.recent[0].headline).toBe("G PRO X SUPERLIGHT 2 + 1 more");
    expect(res.recent[1].headline).toBe("Wave:3 Studio USB");
    expect(res.recent[0].shortDate).toBe("13 Dec 2026");
  });

  it("formats saved address or returns clean fallback", () => {
    expect(formatAccountAddress(null)).toBe("Set during next checkout");
    expect(formatAccountAddress({ city: "Jakarta", street: "Jl. Sudirman 10" })).toBe(
      "Jl. Sudirman 10, Jakarta",
    );
  });
});
