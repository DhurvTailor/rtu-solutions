"use client";

import { useEffect, useRef, useState } from "react";
import { FiFileText, FiInfo } from "react-icons/fi";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function SolutionPdfPreview({ id, hasPreview, isPremium }) {
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(0);
  const previewRef = useRef(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.min(850, Math.floor(entry.contentRect.width)));
    });
    observer.observe(previewRef.current);
    return () => observer.disconnect();
  }, []);

  const error = (
    <p role="alert" className="py-12 text-center text-sm text-gray-500">
      Preview load nahi ho paya.
    </p>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-gray-100">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[#071A3D]">
          <FiFileText size={17} className="text-[#E8700A]" />
          Preview
        </h2>
        {numPages > 0 && (
          <span className="text-xs text-gray-500">
            {numPages} preview {numPages === 1 ? "page" : "pages"}
          </span>
        )}
      </div>

      <div ref={previewRef} className="min-h-75 bg-gray-100 p-2 sm:p-4">
        {hasPreview ? (
          <Document
            file={`/api/preview?id=${id}`}
            loading={<p role="status" className="py-12 text-center text-sm text-gray-500">Loading preview...</p>}
            error={error}
            onLoadSuccess={({ numPages }) => setNumPages(Math.min(2, numPages))}
          >
            {width > 0 && Array.from({ length: numPages }, (_, index) => (
              <div key={index} className="flex justify-center mb-3 last:mb-0">
                <div className="bg-white shadow-sm rounded-sm overflow-hidden max-w-full">
                  <Page
                    pageNumber={index + 1}
                    width={width}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    error={error}
                  />
                </div>
              </div>
            ))}
          </Document>
        ) : (
          <p className="py-12 text-center text-sm text-gray-500">
            Is solution ke liye preview available nahi hai.
          </p>
        )}
      </div>

      {hasPreview && (
        <div className="flex items-start gap-2 px-4 py-3 bg-amber-50 border-t border-amber-100">
          <FiInfo size={14} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700 leading-relaxed">
            Preview mein up to 2 sample pages dikhaye jaate hain.
            {isPremium ? " Complete file purchase ke baad available hogi." : ""}
          </p>
        </div>
      )}
    </div>
  );
}
