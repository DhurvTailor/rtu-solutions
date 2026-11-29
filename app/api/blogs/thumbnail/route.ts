import { NextRequest } from "next/server";
import { hasAdminAccess } from "@/lib/adminAccess";
import { serveImageBlob } from "@/lib/publicImage";
import { hasBlogCover } from "@/services/blogService";

export async function GET(req: NextRequest) {
  try {
    const blobName = req.nextUrl.searchParams.get("blob");
    if (!blobName) return new Response(null, { status: 400 });

    const isPublishedCover = await hasBlogCover(blobName, true);
    if (!isPublishedCover && (!(await hasAdminAccess()) || !(await hasBlogCover(blobName, false)))) {
      return new Response(null, { status: 404 });
    }

    return await serveImageBlob(blobName, isPublishedCover);
  } catch (error) {
    console.error("Blog thumbnail failed", error);
    return new Response(null, { status: 500 });
  }
}
