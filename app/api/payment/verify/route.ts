import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getRazorpayClient, isExpectedRazorpayPayment, isValidRazorpaySignature } from "@/lib/razorpay";
import { getPurchaseByRazorpayOrderId, markPurchasePaid } from "@/services/purchaseService";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user?.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (typeof razorpay_order_id !== "string" || !razorpay_order_id
      || typeof razorpay_payment_id !== "string" || !razorpay_payment_id) {
      return NextResponse.json({ error: "Payment details missing" }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new Error("Razorpay is not configured");

    const purchase = await getPurchaseByRazorpayOrderId(razorpay_order_id);
    if (!purchase || Number(purchase.user_id) !== userId) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const signatureInput = purchase.razorpay_order_id + "|" + razorpay_payment_id;
    if (!isValidRazorpaySignature(signatureInput, razorpay_signature, secret)) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }
    if (purchase.payment_status === "paid") {
      return NextResponse.json({ success: true, solutionId: purchase.solution_id });
    }

    const payment = await getRazorpayClient().payments.fetch(razorpay_payment_id);
    if (payment.id !== razorpay_payment_id || !isExpectedRazorpayPayment(payment, purchase)) {
      return NextResponse.json({ error: "Payment details do not match the order" }, { status: 400 });
    }
    if (payment.status === "authorized" && !payment.captured) {
      return NextResponse.json({ pending: true, error: "Payment is awaiting confirmation" }, { status: 202 });
    }
    if (payment.status !== "captured" || !payment.captured) {
      return NextResponse.json({ error: "Payment was not captured" }, { status: 400 });
    }

    await markPurchasePaid(purchase.id, purchase.razorpay_order_id, payment.id, razorpay_signature);
    return NextResponse.json({ success: true, solutionId: purchase.solution_id });
  } catch (error) {
    console.error("Razorpay verification failed", error);
    return NextResponse.json({ error: "Unable to verify payment" }, { status: 500 });
  }
}
