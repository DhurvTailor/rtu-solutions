import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getRazorpayClient } from "@/lib/razorpay";
import { getSolutionById } from "@/services/solutionService";
import { createPendingPurchase, getPurchaseForSolution } from "@/services/purchaseService";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user?.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return NextResponse.json({ error: "Login karo pehle" }, { status: 401 });
  }

  try {
    const { solution_id } = await req.json();
    const solutionId = Number(solution_id);
    if (!Number.isSafeInteger(solutionId) || solutionId < 1) {
      return NextResponse.json({ error: "Invalid solution ID" }, { status: 400 });
    }

    const solution = await getSolutionById(solutionId);
    if (!solution) {
      return NextResponse.json({ error: "Solution nahi mila" }, { status: 404 });
    }

    if (!solution.is_premium) {
      return NextResponse.json({ error: "Ye free solution hai, payment ki zaroorat nahi" }, { status: 400 });
    }

    const priceRupees = Number(solution.price);
    const amount = Math.round(priceRupees * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) {
      return NextResponse.json({ error: "Invalid solution price" }, { status: 400 });
    }

    let purchase = await getPurchaseForSolution(userId, solutionId);
    if (!purchase?.razorpay_order_id && purchase?.payment_status !== "paid") {
      const order = await getRazorpayClient().orders.create({
        amount,
        currency: "INR",
        receipt: "sol_" + solutionId + "_" + Date.now(),
      });
      await createPendingPurchase(userId, solutionId, priceRupees, order.id);
      purchase = await getPurchaseForSolution(userId, solutionId);
    }

    if (purchase?.payment_status === "paid") {
      return NextResponse.json({ success: true, alreadyPurchased: true });
    }
    if (!purchase?.razorpay_order_id) throw new Error("Purchase order was not recorded");

    return NextResponse.json({
      success: true,
      orderId: purchase.razorpay_order_id,
      amount: Math.round(Number(purchase.amount_paid) * 100),
      keyId: process.env.RAZORPAY_KEY_ID,
      title: solution.title,
    });
  } catch (error) {
    console.error("Razorpay order creation failed", error);
    return NextResponse.json({ success: false, error: "Unable to start checkout" }, { status: 500 });
  }
}
