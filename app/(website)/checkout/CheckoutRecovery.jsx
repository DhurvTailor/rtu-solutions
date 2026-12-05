"use client";

import { useEffect, useState } from "react";

export default function CheckoutRecovery() {
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    const storedId = window.sessionStorage.getItem("rtu_checkout_solution_id");
    if (/^\d+$/.test(storedId || "") && Number(storedId) > 0) {
      setRecovering(true);
      window.sessionStorage.removeItem("rtu_checkout_solution_id");
      window.location.replace(`/checkout?solution_id=${storedId}`);
    }
  }, []);

  return (
    <section className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <p role="alert" className="text-red-600 text-sm mb-4">
          {recovering ? "Restoring your selected PDF..." : "Solution ID missing. Please reopen checkout from the PDF's Buy button."}
        </p>
        {!recovering && (
          <a
            href="/solutions"
            className="inline-flex items-center justify-center rounded-lg bg-[#071A3D] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Browse PDFs
          </a>
        )}
      </div>
    </section>
  );
}
