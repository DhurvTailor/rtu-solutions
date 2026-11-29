import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import db from "@/lib/db";
import { FREE_TRIAL_LIMIT, isFreePdfTrialEnabled } from "@/lib/trialService";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isFreePdfTrialEnabled()) {
    return Response.json({ enabled: false, isNew: false }, { headers });
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ isNew: false }, { status: 401, headers });
    }

    const userId = session.user.id;
    const [[{ purchaseCount }]] = await db.query(
      "SELECT COUNT(*) AS purchaseCount FROM purchases WHERE user_id = ? AND payment_status = 'paid'",
      [userId]
    );
    const [[{ downloadCount }]] = await db.query(
      "SELECT COUNT(*) AS downloadCount FROM download_history WHERE user_id = ?",
      [userId]
    );
    return Response.json({
      enabled: true,
      isNew: Number(purchaseCount) === 0 && Number(downloadCount) === 0,
      freeLimit: FREE_TRIAL_LIMIT,
    }, { headers });
  } catch (error) {
    console.error("Welcome status failed", error);
    return Response.json({ isNew: false }, { status: 500, headers });
  }
}
