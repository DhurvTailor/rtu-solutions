import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";

export function getRazorpayClient() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) throw new Error("Razorpay is not configured");
  return new Razorpay({ key_id, key_secret });
}

export function isValidRazorpaySignature(value: string, signature: unknown, secret: string) {
  if (typeof signature !== "string" || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(value).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export function isExpectedRazorpayPayment(payment: {
  id?: string;
  order_id?: string;
  amount?: number | string;
  currency?: string;
}, purchase: { razorpay_order_id: string; amount_paid: number | string }) {
  const expectedAmount = Math.round(Number(purchase.amount_paid) * 100);
  return Boolean(payment.id)
    && payment.order_id === purchase.razorpay_order_id
    && expectedAmount > 0
    && Number(payment.amount) === expectedAmount
    && payment.currency === "INR";
}
