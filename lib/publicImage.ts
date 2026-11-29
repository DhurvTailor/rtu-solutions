import { downloadBlobBuffer } from "@/lib/azureBlob";
import { isSolutionPdfBlob } from "@/services/solutionService";

function detectImageType(buffer: Buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6))) return "image/gif";
  return null;
}

export async function serveImageBlob(blobName: string, isPublic = true) {
  if (await isSolutionPdfBlob(blobName)) return new Response(null, { status: 404 });

  const file = await downloadBlobBuffer(blobName);
  const contentType = file ? detectImageType(file.buffer) : null;
  if (!file || !contentType) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(file.buffer), {
    headers: {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPublic ? "public, max-age=300, s-maxage=300" : "private, no-store",
    },
  });
}
