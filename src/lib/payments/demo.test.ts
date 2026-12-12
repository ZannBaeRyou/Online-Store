import { describe, expect, it } from "vitest";
import { demoProvider } from "./demo";

describe("demoProvider", () => {
  it("creates a local demo redirectUrl", async () => {
    const res = await demoProvider.createPayment({ id: "ord-123", totalIdr: 2524000 });
    expect(res.redirectUrl).toBe("/pay/demo/ord-123");
  });

  it("verifies valid HMAC webhook signature and rejects tampered payloads", () => {
    const sig = demoProvider.signWebhook({
      orderId: "ord-123",
      status: "paid",
      amount: 2524000,
    });

    expect(
      demoProvider.verifyWebhook({
        orderId: "ord-123",
        status: "paid",
        amount: 2524000,
        signature: sig,
      }),
    ).toBe(true);

    expect(
      demoProvider.verifyWebhook({
        orderId: "ord-123",
        status: "paid",
        amount: 100,
        signature: sig,
      }),
    ).toBe(false);

    expect(
      demoProvider.verifyWebhook({
        orderId: "ord-123",
        status: "paid",
        amount: 2524000,
        signature: "bad-sig",
      }),
    ).toBe(false);
  });
});
