import Link from "next/link";

// Existing youtube_url only. Do not construct an embed for an unknown host.
function getVideoId(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value.trim());
    if (!["https:", "http:"].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase();
    const parts = url.pathname.split("/").filter(Boolean);
    let id = null;

    if (host === "youtu.be") {
      id = parts[0];
    } else if ([
      "youtube.com", "www.youtube.com", "m.youtube.com",
      "youtube-nocookie.com", "www.youtube-nocookie.com",
    ].includes(host)) {
      if (parts[0] === "watch") id = url.searchParams.get("v");
      else if (["embed", "shorts", "live"].includes(parts[0])) id = parts[1];
    }

    return /^[\w-]{11}$/.test(id || "") ? id : null;
  } catch {
    return null;
  }
}

function hasValue(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

export default function SolutionResources({ solution }) {
  const videoId = getVideoId(solution.youtube_url);
  const isPremium = Boolean(solution.is_premium);
  const facts = [
    ["Degree", solution.degree_name],
    ["Branch", solution.branch_name],
    ["Semester", solution.semester_number],
    ["Subject", solution.subject_name],
    ["Study material", solution.solution_type],
  ].filter(([, value]) => hasValue(value));

  const faq = [
    {
      question: "How can I access this study material?",
      answer: isPremium
        ? "Choose Buy & Download above to continue to checkout."
        : "Choose Download Free above to access the PDF.",
    },
    ...(solution.has_preview ? [{
      question: "Can I preview the PDF before downloading?",
      answer: "Use the PDF preview above to review the available sample pages.",
    }] : []),
    ...(videoId ? [{
      question: "Is a related video available?",
      answer: "Yes. You can watch the linked YouTube video in the video section on this page.",
    }] : []),
  ];

  return (
    <div className="bg-gray-50 px-3 pb-10 sm:px-5 lg:px-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {facts.length > 0 && (
          <section aria-labelledby="material-details-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <h2 id="material-details-heading" className="text-xl font-bold text-[#071A3D]">
              Study Material Details
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0 border-b border-gray-100 py-3">
                  <dt className="text-xs font-medium text-gray-500">{label}</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-[#071A3D]">
                    {String(value)}
                  </dd>
                </div>
              ))}
            </dl>
            <Link href="/rtu-solutions"
              className="mt-5 inline-flex font-semibold text-sm text-[#071A3D] underline decoration-[#E8700A] underline-offset-4">
              Browse more RTU study material
            </Link>
          </section>
        )}

        {videoId && (
          <section aria-labelledby="solution-video-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <h2 id="solution-video-heading" className="text-xl font-bold text-[#071A3D]">
              Related Video
            </h2>
            <div className="mt-4 max-w-3xl overflow-hidden rounded-xl bg-[#071A3D]">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                title={`Related video for ${solution.title}`}
                loading="lazy"
                className="aspect-video w-full border-0"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          </section>
        )}

        <section aria-labelledby="solution-faq-heading"
          className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <h2 id="solution-faq-heading" className="text-xl font-bold text-[#071A3D]">
            Frequently Asked Questions
          </h2>
          <div className="mt-3 divide-y divide-gray-100">
            {faq.map(({ question, answer }) => (
              <details key={question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-semibold text-[#071A3D] [&::-webkit-details-marker]:hidden">
                  {question}
                  <span aria-hidden="true" className="shrink-0 text-lg leading-none text-[#E8700A] group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-gray-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
