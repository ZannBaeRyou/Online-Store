import { afterEach, describe, expect, it, vi } from "vitest";
import { demoProvider } from "./demo";

describe("demoProvider", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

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

  it("fails closed in production when PAYMENT_WEBHOOK_SECRET is unset", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PAYMENT_WEBHOOK_SECRET", "");

    expect(() =>
      demoProvider.signWebhook({ orderId: "ord-1", status: "paid", amount: 1000 }),
    ).toThrow();

    expect(
      demoProvider.verifyWebhook({
        orderId: "ord-1",
        status: "paid",
        amount: 1000,
        signature: "any",
      }),
    ).toBe(false);
  });
});
