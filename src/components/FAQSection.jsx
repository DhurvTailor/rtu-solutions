
import Link from "next/link";

const faqs = [
  {
    question: "Where can I find RTU 3rd Semester CS solved question papers?",
    answer:
      "RTU Solutions provides selected B.Tech 3rd Semester Computer Science solved previous year question papers, including Software Engineering, Object-Oriented Programming (OOPS), Digital Electronics, Data Structures and Algorithms (DSA), and Technical Communication. Select your semester and subject to explore the available PDFs.",
    link: "/rtu-solutions",
    linkText: "Explore 3rd Semester PDFs",
  },
  {
    question: "Are RTU 2024 and 2025 solved question papers available?",
    answer:
      "Yes, solved previous year question papers from 2024 and 2025 are available for selected RTU subjects. These resources help students understand examination patterns, practise previous questions, and revise important concepts. Check the PDF catalog for subject-wise availability.",
    link: "/rtu-solutions",
    linkText: "Browse Previous Year Papers",
  },
  {
    question: "Where can I find Analysis of Algorithms (AOA) important questions?",
    answer:
      "You can search for Analysis of Algorithms (AOA) study materials in the RTU Solutions PDF section. Available video lectures and previous year question solutions can also be found on our YouTube channel. Check both platforms for the latest resources.",
    link: "/rtu-solutions",
    linkText: "Find AOA Study Material",
  },
  {
    question: "How can I download RTU solved papers and notes in PDF format?",
    answer:
      "Open the PDF section on RTU Solutions, select your degree, branch, semester, and subject. Choose the required study material and open its preview page. Free resources can be downloaded directly where available, while premium PDFs require a successful purchase.",
    link: "/rtu-solutions",
    linkText: "Explore PDF Downloads",
  },
  {
    question: "Does RTU Solutions provide free and premium study materials?",
    answer:
      "RTU Solutions offers a selection of free and premium educational resources, including previous year question papers, solved papers, important questions, and notes. Each resource page displays its availability, preview, and price where applicable.",
    link: "/rtu-solutions",
    linkText: "View Available Resources",
  },
  {
    question: "Where can I watch RTU exam preparation video lectures?",
    answer:
      "Students can visit the official RTU Solutions YouTube channel to explore available solved question papers, important questions, concept explanations, and exam preparation videos. Video availability depends on the subject and semester.",
    link: "https://www.youtube.com/@RTU-Solutions",
    linkText: "Watch Video Lectures",
  },
  {
    question: "Are study materials available for Civil Engineering and other branches?",
    answer:
      "Our current content focus is Computer Science and Engineering. Students from Civil Engineering and other branches can use the degree, branch, and semester filters to check available resources. Complete subject coverage is not currently guaranteed for every branch.",
    link: "/rtu-solutions",
    linkText: "Check Branch-wise Resources",
  },
  {
    question: "Where can I check RTU semester examination dates?",
    answer:
      "Students should refer to the official Rajasthan Technical University examination timetable and university notifications for confirmed examination dates. Examination schedules may change, so always verify the latest official timetable before planning your preparation.",
  },
  {
    question: "What should I do if a PDF mentioned in a YouTube video is not available?",
    answer:
      "Search for the subject name, semester, and examination year on RTU Solutions. If you cannot find the PDF mentioned in a video, contact our support team with the video title and subject details so we can help you locate the available resource.",
    link: "/contact",
    linkText: "Contact Support",
  },
  {
    question: "Can I download a purchased PDF again without paying twice?",
    answer:
      "Yes. Sign in with the account used for your original purchase and visit the My Purchases section to access your purchased PDFs. If you experience any issue accessing a purchased resource, contact RTU Solutions support for assistance.",
    link: "/faq",
    linkText: "View Purchase and Account FAQs",
  },
];

export default function FAQSection() {
  return (
    <section
      id="student-faq"
      aria-labelledby="student-faq-heading"
      className="relative bg-slate-50 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Section heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#B9650B] sm:text-sm">
            Student Help Center
          </p>

          <h2
            id="student-faq-heading"
            className="text-3xl font-extrabold tracking-tight text-[#10264B] sm:text-4xl lg:text-5xl"
          >
            Frequently Asked Questions
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto mt-4 h-1 w-16 rounded-full bg-[#E8861E]"
          />

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Find answers to common questions about RTU solved
            papers, study materials, previous year questions,
            video lectures and PDF downloads.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_300px]">

          {/* FAQ accordion */}
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <details
                key={faq.question}
                name="rtu-homepage-faq"
                open={index === 0}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors duration-200 hover:border-orange-300 open:border-orange-300"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#E8861E] sm:px-6 [&::-webkit-details-marker]:hidden">

                  <span className="text-sm font-semibold leading-relaxed text-[#10264B] sm:text-base">
                    {faq.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#10264B] transition-colors duration-200 group-open:bg-[#10264B] group-open:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="h-4 w-4"
                    >
                      <path d="M5 12h14" />

                      <path
                        d="M12 5v14"
                        className="origin-center transition-transform duration-200 motion-reduce:transition-none group-open:rotate-90 group-open:scale-y-0"
                      />
                    </svg>
                  </span>
                </summary>

                <div className="faq-answer mx-5 border-t border-slate-100 pb-5 pt-4 sm:mx-6 sm:pb-6">
                  <p className="text-sm leading-7 text-slate-600 sm:text-[15px]">
                    {faq.answer}
                  </p>

                  {faq.link && (
                    <Link
                      href={faq.link}
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#A85509] transition-colors hover:text-[#10264B] focus-visible:outline-2"
                    >
                      {faq.linkText}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>

          {/* Support card */}
          <aside className="rounded-3xl bg-[#10264B] p-7 text-white lg:sticky lg:top-24">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-6 w-6 text-orange-300"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8A8.5 8.5 0 0 1 12.5 20a8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
              </svg>
            </div>

            <h3 className="text-2xl font-bold">
              Still Have a Question?
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-300">
              Need help finding a question paper, choosing study
              materials, or accessing a purchased PDF? Contact
              the RTU Solutions support team.
            </p>

            <Link
              href="/contact"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8861E] px-4 py-3 text-sm font-bold text-[#10264B] transition-colors hover:bg-orange-300"
            >
              Contact Us
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/faq"
              className="mt-3 flex w-full items-center justify-center rounded-xl border border-white/25 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              View All FAQs
            </Link>
          </aside>
        </div>
      </div>

      {/* Lightweight answer animation */}
      <style>{`
        @keyframes rtuFaqReveal {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          #student-faq details[open] .faq-answer {
            animation: rtuFaqReveal 220ms ease-out;
          }
        }
      `}</style>
    </section>
  );
}
