import { NextRequest } from "next/server";
import { serveImageBlob } from "@/lib/publicImage";
import { getSolutionById } from "@/services/solutionService";

export async function GET(req: NextRequest) {
  try {
    const solution = await getSolutionById(req.nextUrl.searchParams.get("id"));
    if (!solution?.thumbnail_blob_name) return new Response(null, { status: 404 });

    return await serveImageBlob(solution.thumbnail_blob_name);
  } catch (error) {
    console.error("Solution thumbnail failed", error);
    return new Response(null, { status: 500 });
  }
}
