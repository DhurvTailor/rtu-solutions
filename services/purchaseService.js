import db from "../lib/db";

export async function createPendingPurchase(userId, solutionId, amountRupees, razorpayOrderId) {
  const [result] = await db.query(
    `
    INSERT INTO purchases (user_id, solution_id, amount_paid, payment_status, razorpay_order_id)
    VALUES (?, ?, ?, 'pending', ?)
    ON DUPLICATE KEY UPDATE
      amount_paid = IF(payment_status = 'paid' OR razorpay_order_id IS NOT NULL, amount_paid, VALUES(amount_paid)),
      razorpay_order_id = IF(payment_status = 'paid', razorpay_order_id, COALESCE(razorpay_order_id, VALUES(razorpay_order_id)))
    `,
    [userId, solutionId, amountRupees, razorpayOrderId]
  );
  return result;
}

export async function getPurchaseForSolution(userId, solutionId) {
  const [rows] = await db.execute(
    "SELECT * FROM purchases WHERE user_id = ? AND solution_id = ? LIMIT 1",
    [userId, solutionId]
  );
  return rows[0];
}

export async function getPurchaseByRazorpayOrderId(razorpayOrderId) {
  const [rows] = await db.query(
    "SELECT * FROM purchases WHERE razorpay_order_id = ? LIMIT 1",
    [razorpayOrderId]
  );
  return rows[0];
}

export async function markPurchasePaid(purchaseId, razorpayOrderId, paymentId, signature) {
  const [result] = await db.query(
    `
    UPDATE purchases
    SET payment_status = 'paid', payment_id = ?, razorpay_signature = ?
    WHERE id = ? AND razorpay_order_id = ? AND payment_status <> 'paid'
    `,
    [paymentId, signature, purchaseId, razorpayOrderId]
  );
  return result;
}

// Download route isi se check karega ki user ne paisa diya hai ya nahi
export async function hasUserPurchased(userId, solutionId) {
  const [rows] = await db.query(
    `
    SELECT id FROM purchases
    WHERE user_id = ? AND solution_id = ? AND payment_status = 'paid'
    LIMIT 1
    `,
    [userId, solutionId]
  );
  return rows.length > 0;
}