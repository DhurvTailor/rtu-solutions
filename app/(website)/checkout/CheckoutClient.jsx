"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useSession, signIn } from "next-auth/react";
import {
  FaLock, FaCreditCard, FaCheckCircle,
  FaFilePdf,
  FaYoutube, FaDownload,
} from "react-icons/fa";

const TYPE_LABELS = {
  complete_notes: "Complete Notes",
  important_questions: "Important Questions",
  pyq_solutions: "PYQ Solutions",
  assignment: "Assignment",
};

function downloadPdf(url) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function pdfUrl(solutionId) {
  return `/api/download?id=${solutionId}`;
}

// ── Safely convert ANY error shape (object, Error, string, null) into a readable string ──
function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message || fallback;
  if (typeof err === "object") {
    // common API error shapes
    if (typeof err.message === "string") return err.message;
    if (typeof err.error === "string") return err.error;
    if (typeof err.description === "string") return err.description;
    try {
      const str = JSON.stringify(err);
      return str && str !== "{}" ? str : fallback;
    } catch {
      return fallback;
    }
  }
  return String(err);
}

// ── Razorpay ka "description" field sirf plain ASCII accept karta hai ──
// Special chars, emoji, unicode dashes waghera hatao warna
// "description contains invalid characters" error aata hai
function sanitizeDescription(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .normalize("NFKD")            // accented/special chars normalize karo
    .replace(/[^\x00-\x7F]/g, "") // sirf ASCII rakho, baaki hatao
    .replace(/[<>&"]/g, "")       // HTML-sensitive chars hatao
    .trim()
    .slice(0, 255);               // Razorpay ka limit bhi hai
}

export default function CheckoutClient({ solution }) {
  const { data: session, status } = useSession();
  const isPremium = Number(solution.is_premium) !== 0;
  const orderRequest = useRef(null);
  const [gateway, setGateway] = useState("loading");
  const [orderAmount, setOrderAmount] = useState(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [paymentResponse, setPaymentResponse] = useState(null);
  const [paymentPending, setPaymentPending] = useState(false);
  const [confirmedDownload, setConfirmedDownload] = useState("");

  useEffect(() => () => orderRequest.current?.abort(), []);

  useEffect(() => {
    if (!paymentResponse) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    let attempts = 0;

    function retry() {
      attempts += 1;
      timer = setTimeout(verify, attempts <= 10 ? 1500 : 5000);
    }

    async function verify() {
      const response = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentResponse),
        signal,
      }).catch(() => null);
      if (signal.aborted) return;
      if (!response || response.status === 429 || response.status >= 500) {
        retry();
        return;
      }

      const result = await response.json().catch(() => null);
      if (signal.aborted) return;
      if (response.status === 202 && result?.pending) {
        setPaymentPending(true);
        retry();
        return;
      }
      setPaymentPending(false);
      if (!response.ok || !result?.success || Number(result.solutionId) !== solution.id) {
        const message = getErrorMessage(result?.error, "Payment verification failed.");
        setError(`${message} Check My Purchases before making another payment.`);
        return;
      }

      const url = pdfUrl(result.solutionId);
      setConfirmedDownload(url);
      downloadPdf(url);
    }

    void verify();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [paymentResponse, solution.id]);

  const price = isPremium ? (orderAmount === null ? Number(solution.price) : orderAmount / 100) : 0;
  const priceLabel = `₹${price.toFixed(price % 1 ? 2 : 0)}`;
  const downloadUrl = confirmedDownload || (!isPremium && status === "authenticated" ? pdfUrl(solution.id) : "");
  const signInForCheckout = () => signIn("google", { callbackUrl: `/checkout?solution_id=${solution.id}` });
  const paymentError = error || (gateway === "failed" && !downloadUrl ? "Payment gateway failed to load." : "");
  const canPay = status === "authenticated" && gateway === "ready";
  const actionDisabled = status === "loading" || paying || Boolean(paymentResponse)
    || (isPremium && status === "authenticated" && !canPay);
  let actionLabel = `Pay ${priceLabel} Securely`;
  if (paymentResponse) {
    actionLabel = error ? "Verification needs attention" : paymentPending ? "Payment pending" : "Verifying payment…";
  } else if (paying) actionLabel = "Processing…";
  else if (status === "loading") actionLabel = "Checking sign-in…";
  else if (status === "unauthenticated") actionLabel = "Sign in to continue";
  else if (!canPay) actionLabel = gateway === "failed" ? "Payment unavailable" : "Loading payment gateway…";

  const handlePay = async () => {
    if (status === "unauthenticated") {
      void signInForCheckout();
      return;
    }
    if (!canPay || paying || paymentResponse || confirmedDownload) return;
    orderRequest.current?.abort();
    const controller = new AbortController();
    orderRequest.current = controller;
    setError("");
    setPaying(true);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solution_id: solution.id }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok || !data.success) {
        throw new Error(getErrorMessage(data.error, "Failed to create order."));
      }

      if (data.alreadyPurchased) {
        if (Number(data.solutionId) !== solution.id) throw new Error("Purchase does not match this PDF.");
        const url = pdfUrl(data.solutionId);
        setConfirmedDownload(url);
        setPaying(false);
        downloadPdf(url);
        return;
      }
      setOrderAmount(data.amount);

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "RTU Solutions",
        description: sanitizeDescription(data.title) || "Solution Purchase",
        order_id: data.orderId,
        handler: (response) => {
          if (controller.signal.aborted) return;
          setError("");
          setPaymentResponse(response);
          setPaying(false);
        },
        modal: { ondismiss: () => {
          if (!controller.signal.aborted) setPaying(false);
        } },
        prefill: {
          name: session?.user?.name || "",
          email: session?.user?.email || "",
        },
        theme: { color: "#D85A30" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(resp?.error, "Payment failed. Please try again."));
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(getErrorMessage(err));
      setPaying(false);
    }
  };

  const actionClass = "w-full py-3.5 lg:py-4 rounded-2xl font-bold text-white text-sm lg:text-base flex items-center justify-center gap-2 bg-[#D85A30] transition-all active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed";
  const checkoutAction = downloadUrl ? (
    <a className={actionClass} href={downloadUrl} download>
      <FaDownload size={14} /> Download PDF
    </a>
  ) : (
    <button type="button" onClick={handlePay} disabled={actionDisabled} className={actionClass}>
      <FaLock size={14} /> {actionLabel}
    </button>
  );

  return (
    <section className="min-h-screen bg-gray-100 pb-28 lg:pb-0">
      {isPremium && status === "authenticated" && (
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          onReady={() => setGateway(typeof window.Razorpay === "function" ? "ready" : "failed")}
          onError={() => setGateway("failed")}
        />
      )}

      <div className="bg-[#071A3D] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-2 text-xs text-gray-400 flex-wrap">
          <span className="text-gray-500">Home</span>
          <span className="text-gray-600">/</span>
          <span className="truncate max-w-25 sm:max-w-none">{solution?.degree_name || "—"}</span>
          <span className="text-gray-600">/</span>
          <span className="truncate max-w-25 sm:max-w-none">{solution?.branch_name || "—"}</span>
          <span className="text-gray-600">/</span>
          <span>Sem {solution?.semester_number || "—"}</span>
          <span className="text-gray-600">/</span>
          <span className="truncate max-w-25 sm:max-w-none">{solution?.subject_name || "—"}</span>
          <span className="text-gray-600">/</span>
          <span className="text-orange-400 font-medium">Checkout</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-start">

          {/* LEFT */}
          <div className="w-full lg:flex-1 space-y-4 min-w-0">
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
              <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                {solution?.thumbnail_blob_name ? (
                  <img
                    src={`/api/thumbnail?id=${solution.id}`}
                    alt={solution.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center gap-2">
                    <FaFilePdf size={36} className="text-gray-300" />
                    <p className="text-xs text-gray-300">No cover image</p>
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                  {solution?.semester_number && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/90 text-blue-700 border border-blue-100">
                      Semester {solution.semester_number}
                    </span>
                  )}
                  {isPremium && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-400/90 text-amber-900">
                      Premium
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-lg bg-green-50 text-green-700 border border-green-100 mb-3">
                  {TYPE_LABELS[solution?.solution_type] || solution?.solution_type}
                </span>
                <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-snug mb-2 wrap-break-word">{solution?.title}</h1>
                {solution?.description && (
                  <p className="text-sm text-gray-500 leading-relaxed mb-4 wrap-break-wordword">{solution.description}</p>
                )}
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Course Details</p>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {[
                    { label: "Degree", val: solution?.degree_name },
                    { label: "Branch", val: solution?.branch_name },
                    { label: "Semester", val: solution?.semester_number ? `Semester ${solution.semester_number}` : null },
                    { label: "Subject", val: solution?.subject_name },
                  ].map((item) => (
                    <div key={item.label} className="bg-gray-50 rounded-xl p-3 border border-gray-100 min-w-0">
                      <p className="text-[10px] text-gray-400 mb-1 font-medium uppercase tracking-wide">{item.label}</p>
                      <p className="text-sm font-semibold text-gray-800 leading-tight wrap-break-word">{item.val || "—"}</p>
                    </div>
                  ))}
                </div>

                {solution?.has_preview && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Free Preview</p>
                    <button
                      onClick={() => setPreviewOpen(!previewOpen)}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      <FaFilePdf className="text-red-400" size={14} />
                      {previewOpen ? "Close preview" : "View free preview"}
                    </button>
                    {previewOpen && (
                      <div className="mt-3 rounded-xl overflow-hidden border border-gray-200">
                        <div className="bg-gray-50 px-4 py-2 flex items-center justify-between border-b border-gray-200 flex-wrap gap-1">
                          <span className="text-xs font-medium text-gray-500">Free sample pages</span>
                          <span className="text-xs text-gray-400">Remaining pages after purchase</span>
                        </div>
                        <iframe
                          src={`/api/preview?id=${solution.id}`}
                          className="w-full"
                          style={{ height: "300px", border: "none", display: "block" }}
                          title="PDF Preview"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT — hidden CTA button on mobile (moved to fixed bottom bar below) */}
          <div className="w-full lg:w-80 lg:shrink-0 space-y-4 lg:sticky lg:top-4">

            <div className="flex items-center gap-1 text-xs overflow-x-auto no-scrollbar">
              {["Product", "Payment", "Download"].map((step, i) => (
                <span key={step} className="flex items-center gap-1 shrink-0">
                  <span className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap ${i < 2 ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-400"}`}>
                    {i + 1}. {step}
                  </span>
                  {i < 2 && <span className="text-gray-300 font-bold">›</span>}
                </span>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Order Summary</p>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4 border border-gray-100">
                <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                  <FaFilePdf className="text-red-400" size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 leading-tight line-clamp-2">{solution?.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{solution?.branch_name} · Sem {solution?.semester_number}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-500 mb-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-700">{priceLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST</span>
                  <span className="font-medium text-gray-700">₹0</span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                <span className="font-bold text-gray-900 text-sm">Total</span>
                <span className="text-2xl font-bold text-orange-500">{priceLabel}</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Billing Details</p>
              {status === "authenticated" ? (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-blue-700">{session?.user?.name?.[0]?.toUpperCase() || "U"}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{session?.user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{session?.user?.email}</p>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <p className="text-xs font-medium text-amber-800">Login required to proceed</p>
                  <button type="button" onClick={signInForCheckout} className="mt-2 text-xs font-bold text-orange-600 underline">
                    Sign in with Google →
                  </button>
                </div>
              )}
            </div>

            {isPremium && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Payment Method</p>
                <div className="flex items-center gap-3 p-3 border border-amber-100 bg-amber-50 rounded-xl">
                  <FaCreditCard className="text-amber-600 shrink-0" size={18} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800">Razorpay</p>
                    <p className="text-xs text-gray-500">UPI · Card · Net Banking · Wallets</p>
                  </div>
                  <FaCheckCircle className="text-green-500 shrink-0 ml-auto" size={14} />
                </div>
              </div>
            )}
            {paymentError && (
              <div role="alert" className="bg-red-50 border border-red-100 rounded-xl p-3">
                <p className="text-red-600 text-xs font-medium text-center wrap-break-word">{paymentError}</p>
              </div>
            )}
            {paymentPending && (
              <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Payment pending. Keep this page open for the automatic PDF download.
              </p>
            )}
            {confirmedDownload && (
              <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
                Payment confirmed. Your PDF download should start automatically.
              </p>
            )}

            {/* CTA Button — desktop/tablet only, mobile uses fixed bottom bar */}
            <div className="hidden lg:block">{checkoutAction}</div>

            {/* ── NEW: clickable Watch Free Video button (only YouTube info box changed) ── */}
            {solution?.youtube_url && (
              <a
                href={solution.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3 hover:bg-red-100 transition-colors"
              >
                <FaYoutube className="text-red-500 shrink-0" size={22} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800">Watch Free Video</p>
                  <p className="text-xs text-gray-500">See video explanation on YouTube</p>
                </div>
                <span className="text-xs font-bold text-red-500 shrink-0">Watch ▶</span>
              </a>
            )}

            {isPremium && (
              <div className="hidden lg:flex items-center justify-center gap-2 text-xs text-gray-400">
                <FaLock size={10} />
                <span>100% Secure · Powered by Razorpay</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── MOBILE FIXED BOTTOM BAR — always visible, no scroll needed ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="shrink-0">
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">Total</p>
            <span className="text-lg font-bold text-orange-500">{priceLabel}</span>
          </div>
          <div className="flex-1 min-w-0">{checkoutAction}</div>
        </div>
      </div>
    </section>
  );
}
