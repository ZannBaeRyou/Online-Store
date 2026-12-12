import crypto from "node:crypto";
import type { PaymentProvider, WebhookPayload } from "./types";

function getSecret(): string | null {
  const configured = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") return null;
  return "noir-demo-webhook-secret";
}

function computeHmac(secret: string, orderId: string, status: string, amount: number): string {
  return crypto
    .createHmac("sha256", secret)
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
    const secret = getSecret();
    if (!secret) {
      throw new Error("PAYMENT_WEBHOOK_SECRET is required in production");
    }
    return computeHmac(secret, orderId, status, amount);
  },

  verifyWebhook(payload: WebhookPayload) {
    const secret = getSecret();
    if (!secret || !payload.signature) return false;
    const expected = computeHmac(secret, payload.orderId, payload.status, payload.amount);
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(payload.signature, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  },
};
