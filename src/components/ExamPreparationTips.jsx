import Image from "next/image";
import Link from "next/link";

const tips = [
  {
    title: "Attempt every required question",
    text: "Follow exam instructions and attempt all required questions within the available time.",
    image: "/exam-tips/attempt-questions.png",
    alt: "A student checks completed examination questions.",
  },
  {
    title: "Write complete answers",
    text: "Aim for detailed, relevant answers. Use 20+ pages as a personal target only when appropriate.",
    image: "/exam-tips/complete-answers.png",
    alt: "A filled engineering examination answer booklet.",
  },
  {
    title: "Keep your English simple",
    text: "Explain concepts using clear sentences, technical keywords, examples and diagrams.",
    image: "/exam-tips/simple-english.png",
    alt: "A student writing a clear engineering explanation with a diagram.",
  },
  {
    title: "Show every important step",
    text: "Include formulas, calculations and reasoning to improve your chances of earning partial marks.",
    image: "/exam-tips/step-by-step.png",
    alt: "An engineering calculation written in an ordered sequence of steps.",
  },
  {
    title: "Never use unfair means",
    text: "Work independently and follow examination rules. Cheating can lead to serious consequences.",
    image: "/exam-tips/honest-exam.png",
    alt: "A student working independently on their examination booklet.",
  },
  {
    title: "Prioritize previous year papers",
    text: "Practise RTU PYQs, identify recurring topics and revise the syllabus accordingly.",
    image: "/exam-tips/previous-year-papers.png",
    alt: "A student comparing previous year question papers.",
  },
];

export default function ExamPreparationTips() {
  return (
    <section
      id="rtu-exam-preparation"
      aria-labelledby="rtu-exam-preparation-heading"
      className="bg-[#FCFBF8] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="mb-12 grid gap-4 border-b border-slate-200 pb-8 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <h2
            id="rtu-exam-preparation-heading"
            className="text-3xl font-extrabold leading-tight tracking-tight text-[#10264B] sm:text-5xl"
          >
            How to prepare for RTU B.Tech exams
          </h2>
          <p className="text-sm leading-7 text-slate-600 sm:text-base">
            My practical advice for solving previous year papers, writing
            effective answers and using your exam time wisely.
          </p>
        </header>

        <div className="grid gap-x-10 md:grid-cols-2">
          {tips.map((tip) => (
            <article
              key={tip.title}
              className="group grid min-w-0 grid-cols-[100px_minmax(0,1fr)] items-center gap-4 border-b border-slate-200 py-6 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6"
            >
              <div className="relative aspect-square w-full overflow-visible">
                <Image
                  src={tip.image}
                  alt={tip.alt}
                  fill
                  sizes="(max-width: 639px) 100px, 150px"
                  className="object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-bold leading-snug text-[#10264B] sm:text-xl">
                  {tip.title}
                </h3>
                <div
                  aria-hidden="true"
                  className="my-3 h-[3px] w-8 rounded-full bg-[#E8861E]"
                />
                <p className="text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7">
                  {tip.text}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-5 rounded-2xl bg-[#10264B] p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h3 className="text-xl font-bold">Start your PYQ practice</h3>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              Find RTU solved papers, notes and important questions by semester.
            </p>
          </div>
          <Link
            href="/rtu-solutions"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E8861E] px-5 py-3 text-sm font-bold text-[#10264B] transition-colors hover:bg-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Explore RTU PYQs <span aria-hidden="true">→</span>
          </Link>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-500">
          Personal preparation advice, not official RTU marking rules.
        </p>
      </div>
    </section>
  );
}
