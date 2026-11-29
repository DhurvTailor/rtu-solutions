import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { FREE_TRIAL_LIMIT, getTrialCount, isFreePdfTrialEnabled } from "@/lib/trialService";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isFreePdfTrialEnabled()) {
    return Response.json({ enabled: false }, { headers });
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ enabled: true, trialsLeft: 0 }, { headers });
    }

    const trialsUsed = await getTrialCount(session.user.id);
    const trialsLeft = Math.max(0, FREE_TRIAL_LIMIT - trialsUsed);
    return Response.json({
      enabled: true,
      trialsUsed,
      trialsLeft,
      freeLimit: FREE_TRIAL_LIMIT,
      isFree: trialsLeft > 0,
    }, { headers });
  } catch (error) {
    console.error("Trial status failed", error);
    return Response.json({ enabled: true, trialsLeft: 0 }, { headers });
  }
}
