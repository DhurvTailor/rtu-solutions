
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  FaBookOpen,
  FaYoutube,
  FaWhatsapp,
  FaPhone,
  FaInstagram,
  FaArrowRight,
} from "react-icons/fa";

import SolutionSearchBar from "./SolutionSearchBar";

export default function Hero() {
  const students = [
    "/studentimg/student1.webp",
    "/studentimg/student2.webp",
    "/studentimg/student3.webp",
    "/studentimg/student4.webp",
  ];

  const contacts = [
    {
      icon: <FaWhatsapp />,
      label: "Contact RTU Solutions on WhatsApp",
      link: "https://whatsapp.com/channel/0029Vb791ri6WaKwNqG93F1K",
      color: "text-green-500",
    },
    {
      icon: <FaPhone />,
      label: "Call RTU Solutions",
      link: "tel:+9521634141",
      color: "text-blue-500",
    },
    {
      icon: <FaInstagram />,
      label: "Follow RTU Solutions on Instagram",
      link: "https://www.instagram.com/rtu_solutions/",
      color: "text-pink-500",
    },
  ];

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#071A35] via-[#0B2C57] to-[#123F75]"
      >
        {/* Background Decorations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 -top-28 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-[-5%] h-72 w-72 rounded-full bg-blue-300/20 blur-3xl"
        />

        {/* Orange Decorative Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-0 hidden h-24 w-72 -skew-x-[40deg] bg-gradient-to-r from-orange-500 to-orange-400 lg:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-20 hidden h-40 w-80 -skew-x-[35deg] rounded-tl-[100px] bg-gradient-to-r from-orange-500 to-orange-400 lg:block"
        />

        {/* Main Hero Container */}
        <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-6 px-4 py-7 sm:px-6 sm:py-9 md:py-10 lg:min-h-[400px] lg:grid-cols-2 lg:gap-8 lg:px-9 lg:py-9 xl:px-12">

          {/* LEFT CONTENT */}
          <div className="relative z-10 order-1 flex w-full flex-col items-start">

           

            {/* Main Heading */}
            <h1
              id="hero-heading"
              className="max-w-2xl text-2xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-3xl md:text-4xl xl:text-[44px]"
            >
              RTU Paper Old{" "}
              <span className="text-orange-500">
                Solutions
              </span>
            </h1>

            {/* Subtitle */}
            <h2 className="mt-3 text-sm font-bold leading-relaxed text-blue-50 sm:text-base">
              Previous Year Papers · Solutions · Notes
            </h2>

            <div className="mt-1 max-w-md text-xs leading-relaxed text-blue-100/80 sm:text-sm">
              Your complete study platform for RTU B.Tech students.
            </div>

            {/* Search Bar */}
            <div className="mt-5 w-full max-w-[560px]">
              <SolutionSearchBar />
            </div>

            {/* CTA Buttons */}
            <div className="mt-5 flex w-full flex-wrap items-center gap-3">

              <Link
                href="#notes-section"
                className="group inline-flex min-h-11 items-center justify-center gap-3 rounded-xl border border-orange-300 bg-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-600 sm:text-sm"
              >
                Explore Notes

                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-orange-600 transition-transform group-hover:translate-x-1">
                  <FaArrowRight size={11} />
                </span>
              </Link>

              <a
                href="https://www.youtube.com/@RTU-Solutions"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Watch RTU Solutions video lectures on YouTube"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1F3F] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-50 sm:text-sm"
              >
                <FaYoutube className="text-lg text-red-600" />
                Watch Videos
              </a>

            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="relative z-10 order-2 flex min-h-[220px] w-full items-center justify-center lg:min-h-[320px] lg:justify-end">

            {/* Image Glow */}
           

            {/* Fully Rounded Image */}
            <div className="relative flex aspect-square w-full max-w-[270px] items-center justify-center overflow-hidden rounded-full border border-white/20 bg-blue-800/30 shadow-xl shadow-blue-950/20 sm:max-w-[310px] md:max-w-[340px] lg:max-w-[350px] xl:max-w-[380px]">

              <Image
                src="/Aboutimg/3DPDF.webp"
                alt="RTU old question papers, PDF study material and solved papers"
                width={700}
                height={700}
                priority
                fetchPriority="high"
                sizes="(max-width: 640px) 270px, (max-width: 1024px) 340px, 380px"
                className="h-full w-full object-contain mix-blend-multiply"
              />

            </div>
          </div>
        </div>

        {/* TRUST SECTION */}
        <div className="relative z-10 border-t border-white/15 bg-white/95">
          <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-center gap-2.5 px-4 py-3 sm:flex-row sm:gap-5">

            {/* Student Images */}
            <div className="flex -space-x-3">
              {students.map((student, index) => (
                <Image
                  key={student}
                  src={student}
                  alt={`RTU student ${index + 1}`}
                  width={36}
                  height={36}
                  sizes="36px"
                  className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm"
                />
              ))}
            </div>

            <div className="text-center text-[11px] font-bold text-[#0B1F3F] sm:text-xs">
              Trusted by 1000+ RTU students
            </div>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <Link
              href="#notes-section"
              className="group inline-flex items-center gap-2 text-[11px] font-bold text-orange-600 transition hover:text-orange-700 sm:text-xs"
            >
              Explore Study Material
              <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>

          </div>
        </div>
      </section>

      {/* FLOATING CONTACT BUTTONS */}
      <div className="fixed bottom-4 right-3 z-50 flex flex-col gap-2 md:bottom-7 md:right-5">
        {contacts.map((contact) => (
          <a
            key={contact.label}
            href={contact.link}
            target={
              contact.link.startsWith("tel:") ? undefined : "_blank"
            }
            rel="noopener noreferrer"
            aria-label={contact.label}
            title={contact.label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl sm:h-11 sm:w-11"
          >
            <div className={contact.color}>
              {contact.icon}
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
