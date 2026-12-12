export type WebhookPayload = {
  orderId: string;
  status: "paid" | "failed";
  amount: number;
  signature: string;
};

export interface PaymentProvider {
  createPayment(order: { id: string; totalIdr: number }): Promise<{ redirectUrl: string }>;
  verifyWebhook(payload: WebhookPayload): boolean;
}
