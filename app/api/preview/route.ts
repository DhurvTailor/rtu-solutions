import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { AnnotationMode, getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { NextRequest, NextResponse } from "next/server";
import { downloadBlobBuffer } from "@/lib/azureBlob";
import { getSolutionById } from "@/services/solutionService";

const resolvePackage = createRequire(join(process.cwd(), "package.json"));
const pdfAssets = dirname(resolvePackage.resolve("pdfjs-dist/package.json"));

type PreviewSurface = {
  canvas: HTMLCanvasElement & { toBuffer(format: "image/jpeg", quality: number): Buffer };
  context: CanvasRenderingContext2D;
};

type PreviewCanvasFactory = {
  create(width: number, height: number): PreviewSurface;
  destroy(surface: PreviewSurface): void;
};

export async function GET(req: NextRequest) {
  try {
    const solution = await getSolutionById(req.nextUrl.searchParams.get("id"));
    if (!solution?.preview_blob_name || !solution.pdf_url) {
      return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
    }

    const original = await downloadBlobBuffer(solution.pdf_url);
    if (!original) {
      return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
    }

    const task = getDocument({
      data: new Uint8Array(original.buffer),
      useSystemFonts: true,
      cMapUrl: join(pdfAssets, "cmaps") + "/",
      iccUrl: join(pdfAssets, "iccs") + "/",
      standardFontDataUrl: join(pdfAssets, "standard_fonts") + "/",
      wasmUrl: join(pdfAssets, "wasm") + "/",
    });
    try {
      const source = await task.promise;
      const pageCount = Math.min(2, source.numPages - 1);
      if (pageCount < 1) {
        return NextResponse.json({ error: "Preview unavailable" }, { status: 404 });
      }

      // Embed only the visible sample pages, without shared resources from the source PDF.
      const preview = await PDFDocument.create();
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

      return new Response(new Uint8Array(await preview.save()), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": "inline",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=300, s-maxage=300",
        },
      });
    } finally {
      await task.destroy();
    }
  } catch (error) {
    console.error("PDF preview failed", error);
    return NextResponse.json({ error: "Preview unavailable" }, { status: 500 });
  }
}
