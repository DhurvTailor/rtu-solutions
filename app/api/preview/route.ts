import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { NextRequest, NextResponse } from "next/server";
import { downloadBlobBuffer } from "@/lib/azureBlob";
import { getSolutionById } from "@/services/solutionService";

export const runtime = "nodejs";

type PreviewSurface = {
  canvas: HTMLCanvasElement & { toBuffer(format: "image/jpeg", quality: number): Buffer };
  context: CanvasRenderingContext2D;
};

type PreviewCanvasFactory = {
  create(width: number, height: number): PreviewSurface;
  destroy(surface: PreviewSurface): void;
};

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: "Invalid solution ID" }, { status: 400 });
  }

  let stage = "solution lookup";
  try {
    const solution = await getSolutionById(id);
    if (!solution?.pdf_url) {
      return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
    }

    stage = "Azure download";
    const original = await downloadBlobBuffer(solution.pdf_url);
    if (!original) {
      return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
    }

    stage = "PDF.js initialization";
    const resolvePackage = createRequire(join(process.cwd(), "package.json"));
    const pdfAssets = dirname(resolvePackage.resolve("pdfjs-dist/package.json"));
    const { AnnotationMode, getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const task = getDocument({
      data: new Uint8Array(original.buffer),
      useSystemFonts: true,
      cMapUrl: join(pdfAssets, "cmaps") + "/",
      iccUrl: join(pdfAssets, "iccs") + "/",
      standardFontDataUrl: join(pdfAssets, "standard_fonts") + "/",
      wasmUrl: join(pdfAssets, "wasm") + "/",
    });
    try {
      stage = "PDF rendering";
      const source = await task.promise;
      if (source.numPages === 0) {
        return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
      }

      const preview = await PDFDocument.create();
      if (source.numPages === 1) {
        // A single page can contain the entire solution. Generate a card without source content.
        const card = preview.addPage([420, 200]);
        const heading = await preview.embedFont(StandardFonts.HelveticaBold);
        const body = await preview.embedFont(StandardFonts.Helvetica);
        card.drawText("Single-page document", {
          x: 24, y: 112, size: 22, font: heading, color: rgb(0.03, 0.10, 0.24),
        });
        card.drawText("Open the full PDF from the solution page.", {
          x: 24, y: 80, size: 13, font: body, color: rgb(0.29, 0.33, 0.39),
        });
      }

      // Embed only the visible sample pages, without shared resources from the source PDF.
      const pageCount = Math.min(2, source.numPages - 1);
      const canvasFactory = source.canvasFactory as PreviewCanvasFactory;
      for (let number = 1; number <= pageCount; number++) {
        const page = await source.getPage(number);
        const dimensions = page.getViewport({ scale: 1 });
        const scale = Math.min(2, 1600 / Math.max(dimensions.width, dimensions.height));
        const viewport = page.getViewport({ scale });
        const graphics = canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height));
        try {
          await page.render({
            canvas: graphics.canvas,
            canvasContext: graphics.context,
            viewport,
            annotationMode: AnnotationMode.DISABLE,
          }).promise;
          const image = await preview.embedJpg(graphics.canvas.toBuffer("image/jpeg", 85));
          const sample = preview.addPage([dimensions.width, dimensions.height]);
          sample.drawImage(image, { x: 0, y: 0, width: dimensions.width, height: dimensions.height });
        } finally {
          canvasFactory.destroy(graphics);
        }
      }

      const bytes = new Uint8Array(await preview.save());
      return new Response(bytes, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": "inline",
          "Content-Length": String(bytes.byteLength),
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=300, s-maxage=300",
        },
      });
    } finally {
      await task.destroy();
    }
  } catch (error) {
    console.error("PDF preview failed", {
      id,
      stage,
      name: error instanceof Error ? error.name : undefined,
      code: error && typeof error === "object" && "code" in error ? error.code : undefined,
      status: error && typeof error === "object" && "statusCode" in error ? error.statusCode : undefined,
    });
    return NextResponse.json({ error: "Preview unavailable" }, { status: 500 });
  }
}
