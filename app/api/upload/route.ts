

import { NextRequest, NextResponse } from "next/server";
import { hasAdminAccess } from "@/lib/adminAccess";
import { addSolution, updateSolution } from "@/services/solutionService";
import { deleteBlob } from "@/lib/azureBlob";

export async function POST(req: NextRequest) {
  try {
    if (!(await hasAdminAccess())) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const {
      blobName,
      previewBlobName = null,
      thumbnailBlobName = null,
      youtube_url = null,
      oldBlobName = null,
      oldPreviewBlobName = null,
      oldThumbnailBlobName = null,
      subject_id: subjectId,
      solution_type: solutionType,
      price,
      title,
      description = "",
      is_premium: isPremium = "0",
      update_id: updateId = null,
    } = body;

    if (!blobName || !subjectId || !solutionType || !price || !title) {
      return NextResponse.json(
        { error: "Subject, Title, Type, Price and PDF are all required" },
        { status: 400 }
      );
    }

    if (updateId) {
      await updateSolution(
        parseInt(updateId),
        subjectId,
        title,
        solutionType,
        blobName,
        description,
        parseInt(isPremium),
        parseInt(price),
        previewBlobName,
        thumbnailBlobName,
        youtube_url
      );
    } else {
      await addSolution(
        subjectId,
        title,    
        solutionType,
        blobName,
        description,
        parseInt(isPremium),
        parseInt(price),
        previewBlobName,
        thumbnailBlobName,
        youtube_url
      );
    }

    // Delete old blobs after DB save succeeds
    if (updateId) {
      if (oldBlobName && oldBlobName !== blobName) {
        try { await deleteBlob(oldBlobName); } catch (e) { console.error("Old PDF delete failed:", e); }
      }
      if (oldPreviewBlobName && oldPreviewBlobName !== previewBlobName) {
        try { await deleteBlob(oldPreviewBlobName); } catch (e) { console.error("Old preview delete failed:", e); }
      }
      if (oldThumbnailBlobName && oldThumbnailBlobName !== thumbnailBlobName) {
        try { await deleteBlob(oldThumbnailBlobName); } catch (e) { console.error("Old thumbnail delete failed:", e); }
      }
    }

    return NextResponse.json({
      success: true,
      message: updateId ? "Solution updated successfully!" : "Solution added successfully!",
      blobName,
    });
  } catch (error) {
    console.error("upload error:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}