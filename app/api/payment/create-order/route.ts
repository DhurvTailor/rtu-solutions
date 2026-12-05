import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getRazorpayClient } from "@/lib/razorpay";
import { parseSolutionId } from "@/lib/solutionId";
import { getSolutionById } from "@/services/solutionService";
import { createPendingPurchase, getPurchaseForSolution } from "@/services/purchaseService";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user?.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const solutionId = parseSolutionId(body?.solution_id);
    if (solutionId === null) {
      return NextResponse.json({ error: "Invalid solution ID" }, { status: 400 });
    }

    const solution = await getSolutionById(solutionId);
    if (!solution?.pdf_url) {
      return NextResponse.json({ error: "PDF not found for this solution." }, { status: 404 });
    }

    if (!solution.is_premium) {
      return NextResponse.json({ error: "This PDF is free." }, { status: 400 });
    }

    const priceRupees = Number(solution.price);
    const amount = Math.round(priceRupees * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json({ error: "Invalid solution price" }, { status: 400 });
    }

    let purchase = await getPurchaseForSolution(userId, solutionId);
    if (purchase?.payment_status === "paid") {
      return NextResponse.json({ success: true, alreadyPurchased: true, solutionId });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keyId || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Payments are currently unavailable. Please try again later." }, { status: 503 });
    }
    if (!purchase?.razorpay_order_id) {
      const order = await getRazorpayClient().orders.create({
        amount,
        currency: "INR",
        receipt: "sol_" + solutionId + "_" + Date.now(),
      });
      await createPendingPurchase(userId, solutionId, priceRupees, order.id);
      purchase = await getPurchaseForSolution(userId, solutionId);
    }

    if (purchase?.payment_status === "paid") {
      return NextResponse.json({ success: true, alreadyPurchased: true, solutionId });
    }
    if (!purchase?.razorpay_order_id) throw new Error("Purchase order was not recorded");

    return NextResponse.json({
      success: true,
      orderId: purchase.razorpay_order_id,
      amount: Math.round(Number(purchase.amount_paid) * 100),
      keyId,
      title: solution.title,
    });
  } catch (error) {
    console.error("Razorpay order creation failed", error);
    return NextResponse.json({ success: false, error: "Unable to start checkout" }, { status: 500 });
  }
}
