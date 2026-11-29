import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { openBlobDownload } from "@/lib/azureBlob";
import { isFreePdfTrialEnabled, redeemTrialDownload } from "@/lib/trialService";
import { getSolutionById, isSolutionPdfBlob } from "@/services/solutionService";
import { hasUserPurchased } from "@/services/purchaseService";
import { logDownload } from "@/services/downloadHistoryService";

const privateHeaders = { "Cache-Control": "private, no-store" };

export function HEAD() {
  return new Response(null, {
    status: 405,
    headers: { ...privateHeaders, Allow: "GET" },
  });
}

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: "Invalid solution ID" }, { status: 400, headers: privateHeaders });
  }

  let stream: Readable | undefined;
  try {
    const session = await getServerSession(authOptions);
    const userId = Number(session?.user?.id);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return NextResponse.redirect(new URL("/login", req.url), { headers: privateHeaders });
    }

    const solution = await getSolutionById(id);
    if (!solution?.pdf_url) {
      return NextResponse.json({ error: "PDF not found" }, { status: 404, headers: privateHeaders });
    }

    if (!solution.is_premium && await isSolutionPdfBlob(solution.pdf_url, true)) {
      return NextResponse.json({ error: "This listing cannot deliver a premium PDF" }, { status: 403, headers: privateHeaders });
    }

    const needsPayment = Boolean(solution.is_premium) && !(await hasUserPurchased(userId, id));
    if (needsPayment && !isFreePdfTrialEnabled()) {
      return NextResponse.json({ error: "Payment required" }, { status: 403, headers: privateHeaders });
    }

    const download = await openBlobDownload(solution.pdf_url, req.signal);
    if (!download) {
      return NextResponse.json({ error: "PDF not found" }, { status: 404, headers: privateHeaders });
    }

    stream = download.stream;
    if (needsPayment) {
      if (!(await redeemTrialDownload(userId, id))) {
        stream.destroy();
        return NextResponse.json({ error: "Payment required" }, { status: 403, headers: privateHeaders });
      }
    } else {
      await logDownload(userId, id, false);
    }

    const filename = (solution.title || "solution").replace(/[^a-zA-Z0-9.\-_ ]/g, "_").trim() || "solution";
    const headers = new Headers({
      ...privateHeaders,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + filename + '.pdf"',
      "X-Content-Type-Options": "nosniff",
    });
    if (download.length !== undefined) headers.set("Content-Length", String(download.length));

    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, { headers });
  } catch (error) {
    stream?.destroy();
    console.error("PDF download failed", error);
    return NextResponse.json({ error: "Download unavailable" }, { status: 500, headers: privateHeaders });
  }
}
