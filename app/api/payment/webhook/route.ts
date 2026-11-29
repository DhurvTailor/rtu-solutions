import { NextRequest, NextResponse } from "next/server";
import { isExpectedRazorpayPayment, isValidRazorpaySignature } from "@/lib/razorpay";
import { getPurchaseByRazorpayOrderId, markPurchasePaid } from "@/services/purchaseService";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new Error("Razorpay webhook is not configured");

    if (!isValidRazorpaySignature(rawBody, signature, secret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    if (event.event !== "payment.captured") {
      return NextResponse.json({ received: true });
    }

    const payment = event.payload?.payment?.entity;
    if (typeof payment?.order_id !== "string" || payment.status !== "captured" || payment.captured !== true) {
      return NextResponse.json({ error: "Invalid captured payment" }, { status: 400 });
    }

    const purchase = await getPurchaseByRazorpayOrderId(payment.order_id);
    if (!purchase || purchase.payment_status === "paid") {
      return NextResponse.json({ received: true });
    }
    if (!isExpectedRazorpayPayment(payment, purchase)) {
      return NextResponse.json({ error: "Payment details do not match the order" }, { status: 400 });
    }

    await markPurchasePaid(purchase.id, purchase.razorpay_order_id, payment.id, "webhook_captured");
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook processing failed", error);
    return NextResponse.json({ error: "Could not process payment event" }, { status: 500 });
  }
}
