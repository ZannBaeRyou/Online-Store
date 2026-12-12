import crypto from "node:crypto";
import type { PaymentProvider, WebhookPayload } from "./types";

function getSecret(): string {
  return process.env.PAYMENT_WEBHOOK_SECRET || "noir-demo-webhook-secret";
}

function computeHmac(orderId: string, status: string, amount: number): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${orderId}:${status}:${amount}`)
    .digest("hex");
}

export const demoProvider: PaymentProvider & {
  signWebhook: (input: { orderId: string; status: "paid" | "failed"; amount: number }) => string;
} = {
  async createPayment(order) {
    return { redirectUrl: `/pay/demo/${order.id}` };
  },

  signWebhook({ orderId, status, amount }) {
    return computeHmac(orderId, status, amount);
  },

  verifyWebhook(payload: WebhookPayload) {
    if (!payload.signature) return false;
    const expected = computeHmac(payload.orderId, payload.status, payload.amount);
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(payload.signature, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  },
};
