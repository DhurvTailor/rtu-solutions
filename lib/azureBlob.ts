



import type { Readable } from "node:stream";
import { BlobServiceClient, BlobSASPermissions } from "@azure/storage-blob";

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;

function getContainerClient() {
  if (!connectionString) {
    throw new Error(
      "AZURE_STORAGE_CONNECTION_STRING missing hai Vercel env variables mein"
    );
  }
  if (!connectionString.includes("AccountName=") || !connectionString.includes("AccountKey=")) {
    throw new Error(
      "AZURE_STORAGE_CONNECTION_STRING ka format galat hai — AccountName= aur AccountKey= dono honi chahiye. Azure Portal se connection string dobara copy karo."
    );
  }
  if (!containerName) {
    throw new Error(
      "AZURE_STORAGE_CONTAINER_NAME missing hai env variables mein"
    );
  }
  const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  return blobServiceClient.getContainerClient(containerName);
}

// Unique blob name banao (file upload nahi karta, sirf naam generate karta hai)
export function generateBlobName(fileName: string): string {
  return `${Date.now()}-${fileName.replace(/\s+/g, "_")}`;
}

// ── Write-only SAS URL — frontend isi URL par directly PUT karega ──
// Isse PDF Vercel server se hokar nahi guzarta, seedha Azure jaata hai,
// isliye Vercel ki 4.5MB body limit yahan apply nahi hoti.
// export const getUploadSasUrl = async (blobName: string): Promise<string> => {
//   const containerClient = getContainerClient();
//   const blockBlobClient = containerClient.getBlockBlobClient(blobName);
//   const sasUrl = await blockBlobClient.generateSasUrl({
//     permissions: BlobSASPermissions.parse("cw"), // create + write — naya blob upload karne ke liye
//     expiresOn: new Date(new Date().valueOf() + 15 * 60 * 1000), // 15 min
//   });
//   return sasUrl;
// };


export const getUploadSasUrl = async (
  blobName: string,
  contentType: string = "application/pdf"  // ← NEW param
): Promise<string> => {
  const containerClient = getContainerClient();
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  const sasUrl = await blockBlobClient.generateSasUrl({
    permissions: BlobSASPermissions.parse("cw"),
    expiresOn: new Date(new Date().valueOf() + 15 * 60 * 1000),
    contentType: contentType,  // ← NEW
  });
  return sasUrl;
};



// ── Legacy server-side upload (ab use nahi ho raha, chhoti files ke liye fallback) ──
export const uploadPDFToAzure = async (
  fileBuffer: Buffer,
  fileName: string
): Promise<string> => {
  const containerClient = getContainerClient();
  const uniqueName = generateBlobName(fileName);
  const blockBlobClient = containerClient.getBlockBlobClient(uniqueName);
  await blockBlobClient.uploadData(fileBuffer, {
    blobHTTPHeaders: { blobContentType: "application/pdf" },
  });
  return uniqueName;
};

export const deleteBlob = async (blobName: string): Promise<boolean> => {
  const containerClient = getContainerClient();
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  const result = await blockBlobClient.deleteIfExists();
  return result.succeeded;
};



export async function openBlobDownload(blobName: string, abortSignal?: AbortSignal) {
  const blob = getContainerClient().getBlockBlobClient(blobName);
  try {
    const response = await blob.download(0, undefined, { abortSignal });
    if (!response.readableStreamBody) return null;
    return {
      stream: response.readableStreamBody as Readable,
      length: response.contentLength,
      contentType: response.contentType,
    };
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error && error.statusCode === 404) return null;
    throw error;
  }
}

export const downloadBlobBuffer = async (
  blobName: string
): Promise<{ buffer: Buffer; contentType: string } | null> => {
  const download = await openBlobDownload(blobName);
  if (!download) return null;

  const chunks: Buffer[] = [];
  for await (const chunk of download.stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return {
    buffer: Buffer.concat(chunks),
    contentType: download.contentType || "application/octet-stream",
  };
};








// Generic buffer upload — docx, images, kisi bhi content type ke liye
export const uploadBufferToAzure = async (
  fileBuffer: Buffer,
  blobName: string,
  contentType: string
): Promise<string> => {
  const containerClient = getContainerClient();
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  await blockBlobClient.uploadData(fileBuffer, {
    blobHTTPHeaders: { blobContentType: contentType },
  });
  return blobName;
};