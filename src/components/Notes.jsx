
"use client";

import React, { useEffect, useState } from "react";
import { SiGoogledrive } from "react-icons/si";
import {
  FiX,
  FiBookOpen,
  FiFilter,
  FiLock,
  FiEye,
  FiDownload,
  FiChevronRight,
} from "react-icons/fi";
import { FaGift } from "react-icons/fa";

const SOLUTION_TYPE_LABELS = {
  complete_notes: "Complete Notes",
  important_questions: "Important Questions",
  pyq_solutions: "PYQ Solutions",
  assignment: "Assignment",
};

function slugify(text) {
  if (!text) return "";

  return text
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[–—]/g, "-")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-{2,}/g, "-")
    .trim()
    .replace(/^-|-$/g, "");
}

function truncateDesc(text, limit = 180) {
  if (!text) return null;

  return text.length > limit
    ? text.slice(0, limit).trimEnd() + "..."
    : text;
}

// STATUS BADGE
function StatusBadge({ sol, isFree }) {
  if (sol.is_premium && isFree) {
    return (
      <span className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-lg border border-green-300 bg-green-100 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-green-800 shadow-sm">
        <FaGift size={11} />
        FREE Trial
      </span>
    );
  }

  // if (sol.is_premium) {
  //   return (
  //     <span className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-amber-800 shadow-sm">
  //       <FiLock size={11} />
  //       Premium · ₹{parseFloat(sol.price || 0).toFixed(0)}
  //     </span>
  //   );
  // }

  // return (
  //   <span className="absolute top-2.5 left-2.5 z-10 rounded-lg border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-emerald-800 shadow-sm">
  //     Free
  //   </span>
  // );
}

// TYPE BADGE
function TypeBadge({ type }) {
  return (
    <span className="absolute bottom-2.5 right-2.5 z-10 max-w-[65%] truncate rounded-lg bg-[#071A3D]/90 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-white shadow-sm">
      {SOLUTION_TYPE_LABELS[type] || type}
    </span>
  );
}

// PREVIEW BUTTON
function SeePdfButton({ sol }) {
  return (
    <a
      href={`/solutions/${sol.id}-${slugify(sol.title)}`}
      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-bold text-[#10264B] hover:border-[#10264B] hover:bg-slate-50 transition-all"
    >
      <FiEye size={16} />
      Preview
    </a>
  );
}

// ACTION BUTTON
function ActionButton({ sol, isFree }) {
  if (sol.is_premium && isFree) {
    return (
      <a
        href={`/checkout?solution_id=${sol.id}`}
        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-all"
      >
        <FaGift size={14} />
        Get FREE
      </a>
    );
  }

  if (sol.is_premium) {
    return (
      <a
        href={`/checkout?solution_id=${sol.id}`}
        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#e8861e] px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1b3d70] transition-all"
      >
        <FiLock size={14} />
        Buy ₹{parseFloat(sol.price || 0).toFixed(0)}
      </a>
    );
  }

  return (
    <a
      href={`/api/download?id=${sol.id}`}
      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8750A] px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#CB6000] transition-all"
    >
      <FiDownload size={15} />
      Download Free
    </a>
  );
}

// HORIZONTAL SOLUTION CARD
function SolutionCard({ sol, isFree }) {
  return (
    <article className="group flex w-full min-w-0 flex-col sm:flex-row overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-orange-300 hover:shadow-lg transition-all duration-300">

    
{/* IMAGE - FULL THUMBNAIL */}
<div className="relative w-full sm:w-[260px] lg:w-[300px] xl:w-[340px] shrink-0 bg-slate-50 overflow-hidden">

  <div className="relative w-full aspect-[16/9] flex items-center justify-center">

    {sol.thumbnail_blob_name ? (
      <img
        src={`/api/thumbnail?id=${sol.id}`}
        alt={sol.title || "Study material"}
        loading="lazy"
        className="w-full h-full object-contain"
      />
    ) : (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-100">
        <FiBookOpen size={36} className="text-slate-400" />
        <span className="text-xs font-semibold text-slate-500">
          No Thumbnail
        </span>
      </div>
    )}

  </div>

  {/* <StatusBadge sol={sol} isFree={isFree} />
  <TypeBadge type={sol.solution_type} /> */}

</div>


      {/* CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5 lg:p-6">

        <div className="min-w-0">
          <h3 className="mb-2 text-base sm:text-lg lg:text-xl font-bold leading-snug text-[#10264B] line-clamp-2">
            {sol.title}
          </h3>

          {sol.description ? (
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 line-clamp-2 sm:line-clamp-3">
              {truncateDesc(sol.description)}
            </p>
          ) : (
            <p className="text-sm text-slate-400 italic">
              No description added.
            </p>
          )}
        </div>

        {/* BUTTONS */}
        <div className="flex w-full flex-wrap gap-2 sm:max-w-[380px]">
          <SeePdfButton sol={sol} />
          <ActionButton sol={sol} isFree={isFree} />
        </div>

      </div>
    </article>
  );
}

// MAIN COMPONENT
export default function Notes() {
  const [degrees, setDegrees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [solutions, setSolutions] = useState([]);

  const [degree, setDegree] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingSolutions, setLoadingSolutions] = useState(false);

  const [trialsLeft, setTrialsLeft] = useState(0);

  // TRIAL STATUS
  useEffect(() => {
    fetch("/api/user/trial-status")
      .then((r) => r.json())
      .then((data) => setTrialsLeft(data.enabled ? data.trialsLeft : 0))
      .catch(() => {});
  }, []);

  // GET DEGREES
  useEffect(() => {
    fetch("/api/degrees")
      .then((r) => r.json())
      .then((data) => {
        setDegrees(data);
        if (data.length > 0) {
          setDegree(String(data[0].id));
        }
      })
      .catch(() => {});
  }, []);

  // GET BRANCHES
  useEffect(() => {
    if (!degree) return;

    fetch(`/api/branch?degree_id=${degree}`)
      .then((r) => r.json())
      .then((data) => {
        setBranches(data);
        setSemesters([]);
        setSubjects([]);
        setSolutions([]);
        setSemester("");
        setSubject("");

        if (data.length > 0) {
          setBranch(String(data[0].id));
        } else {
          setBranch("");
        }
      })
      .catch(() => {});
  }, [degree]);

  // GET SEMESTERS
  useEffect(() => {
    if (!branch) return;

    fetch(`/api/semesters?branch_id=${branch}`)
      .then((r) => r.json())
      .then((data) => {
        setSemesters(data);
        setSubjects([]);
        setSolutions([]);
        setSemester("");
        setSubject("");

        if (data.length > 0) {
          setSemester(String(data[0].id));
        }
      })
      .catch(() => {});
  }, [branch]);

  // GET SUBJECTS
  useEffect(() => {
    if (!semester) return;

    setLoadingSubjects(true);

    fetch(`/api/subjects?semester_id=${semester}`)
      .then((r) => r.json())
      .then((data) => {
        setSubjects(data);
        setSolutions([]);
        setSubject("");

        if (data.length > 0) {
          setSubject(String(data[0].id));
        }
      })
      .catch(() => setSubjects([]))
      .finally(() => setLoadingSubjects(false));
  }, [semester]);

  // GET SOLUTIONS
  useEffect(() => {
    if (!subject) return;

    setLoadingSolutions(true);

    fetch(`/api/solutions?subject_id=${subject}`)
      .then((r) => r.json())
      .then((data) => setSolutions(data))
      .catch(() => setSolutions([]))
      .finally(() => setLoadingSolutions(false));
  }, [subject]);

  // SELECTED DATA
  const selectedDegreeName = degrees.find(
    (d) => String(d.id) === degree
  )?.name;

  const selectedBranchName = branches.find(
    (b) => String(b.id) === branch
  )?.name;

  const selectedSemester = semesters.find(
    (s) => String(s.id) === semester
  );

  const hasPath = degree || branch || semester;

  const resetAll = () => {
    setDegree("");
    setBranch("");
    setSemester("");
    setSubject("");
  };

  // SELECT INPUT STYLES
  const selectClass =
    "h-12 sm:h-13 w-full rounded-xl border border-slate-300 bg-white px-3 sm:px-4 text-sm sm:text-base font-semibold text-[#10264B] outline-none transition focus:border-[#E8750A] focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

  // LABEL STYLES
  const labelClass =
    "mb-2 block text-xs sm:text-sm font-bold uppercase tracking-wider text-[#334766]";

  return (
    <section
      id="notes-section"
      className="min-h-screen w-full overflow-x-hidden bg-[#F4F6FA]"
    >

    
{/* HEADER */}
<header className="sticky top-0 z-30 w-full border-b border-slate-700 bg-[#071A3D] shadow-md">
  <div className="w-full px-4 py-4 sm:px-6 sm:py-5 lg:px-8 xl:px-10">

    <div className="relative flex min-h-10 items-center justify-end">

      {/* CENTER HEADING */}
      <h1 className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-lg font-extrabold tracking-wide text-white sm:text-2xl lg:text-4xl">
        Search Old RTU Papers Solutions PDF 
      </h1>

      {/* RESET BUTTON */}
   
    </div>

    {/* TRIAL BANNER */}
    {trialsLeft > 0 && (
      <div className="mt-3 flex justify-center">
        <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-green-400/30 bg-green-500/10 px-3 py-2">
          <FaGift className="shrink-0 text-green-400" size={14} />

          <span className="text-xs font-semibold text-green-300 sm:text-sm">
            {trialsLeft} Free PDF{trialsLeft > 1 ? "s" : ""} remaining — Download any premium PDF free!
          </span>
        </div>
      </div>
    )}

  </div>
</header>


    {/* MAIN CONTAINER - CENTERED */}
<main className=" w-8xl mx-auto px-3 sm:px-5 lg:px-7 xl:px-10 2xl:px-12 py-5 sm:py-7 space-y-5 sm:space-y-6">

  {/* COURSE FILTER */}
  <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">

            {/* DEGREE */}
            <div className="min-w-0">
              <label className={labelClass}>
                Degree
              </label>

              <select
                className={selectClass}
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
              >
                <option value="">Select degree</option>

                {degrees.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* BRANCH */}
            <div className="min-w-0">
              <label className={labelClass}>
                Branch
              </label>

              <select
                className={selectClass}
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                disabled={!degree}
              >
                <option value="">Select branch</option>

                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SEMESTER */}
            <div className="min-w-0 sm:col-span-2 xl:col-span-1">
              <label className={labelClass}>
                Semester
              </label>

              <select
                className={selectClass}
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                disabled={!branch}
              >
                <option value="">Select semester</option>

                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    Semester {s.semester_number || s.name}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* SUBJECT + SOLUTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)] 2xl:grid-cols-[340px_minmax(0,1fr)] gap-5 lg:gap-6 w-full">

          {/* SUBJECT SIDEBAR */}
          {semester && (
            <aside className="w-full min-w-0 rounded-2xl border border-[#243C65] bg-[#10264B] p-4 sm:p-5 shadow-md">

              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15">
                  <FiBookOpen
                    size={21}
                    className="text-[#FF9A36]"
                  />
                </div>

                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  Select Subject
                </h2>
              </div>

              {loadingSubjects ? (
                <p className="py-5 text-center text-sm text-slate-300">
                  Loading subjects...
                </p>
              ) : subjects.length === 0 ? (
                <p className="py-5 text-center text-sm text-slate-300">
                  No subjects found for this semester.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-col">

                  {subjects.map((sub) => {
                    const active =
                      String(subject) === String(sub.id);

                    return (
                      <button
                        key={sub.id}
                        onClick={() => setSubject(String(sub.id))}
                        className={`group flex min-h-[48px] min-w-0 items-center justify-between gap-1.5 rounded-xl border px-2.5 sm:px-3 py-2.5 text-left text-xs sm:text-sm font-bold transition-all duration-200 active:scale-[0.98] ${
                          active
                            ? "border-[#FF9A36] bg-[#E8750A] text-white shadow-md shadow-orange-900/20"
                            : "border-slate-200 bg-white text-[#10264B] hover:border-orange-400 hover:bg-orange-50"
                        }`}
                      >
                        <span className="min-w-0 leading-snug">
                          {sub.name}
                        </span>

                        <FiChevronRight
                          size={15}
                          className={`shrink-0 ${
                            active
                              ? "text-white"
                              : "text-slate-400 group-hover:text-orange-500"
                          }`}
                        />
                      </button>
                    );
                  })}

                </div>
              )}
            </aside>
          )}

          {/* SOLUTIONS PANEL */}
          <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* PANEL HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 py-4">

              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100">
                  <FiBookOpen
                    size={19}
                    className="text-[#E8750A]"
                  />
                </div>

                <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#10264B]">
                  Available Study Materials
                </h2>
              </div>

              {solutions.length > 0 && (
                <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs sm:text-sm font-bold text-[#C65C00]">
                  {solutions.length} Materials
                </span>
              )}

            </div>

            {/* LOADING */}
            {loadingSolutions ? (
              <div className="flex min-h-[250px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-orange-100 border-t-[#E8750A]" />

                  <p className="text-sm font-semibold text-slate-500">
                    Loading study materials...
                  </p>
                </div>
              </div>
            ) : solutions.length === 0 ? (

              /* EMPTY STATE */
              <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-12 text-center">

                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-100 bg-orange-50">
                  <FiBookOpen
                    size={30}
                    className="text-[#E8750A]"
                  />
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-[#10264B]">
                  {subject
                    ? "No Study Materials Found"
                    : "Select a Subject"}
                </h3>

                <p className="mt-2 max-w-md text-sm sm:text-base leading-relaxed text-slate-500">
                  {subject
                    ? "No study materials have been uploaded for this subject yet."
                    : "Choose a subject to explore available notes, previous year papers and solutions."}
                </p>
              </div>

            ) : (

              /* HORIZONTAL CARD LIST */
              <div className="flex w-full flex-col gap-3 sm:gap-4 p-3 sm:p-5 lg:p-6">

                {solutions.map((sol) => (
                  <SolutionCard
                    key={sol.id}
                    sol={sol}
                    isFree={trialsLeft > 0}
                  />
                ))}

              </div>
            )}

          </div>
        </div>

      </main>
    </section>
  );
}
