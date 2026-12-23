
import type { Metadata } from "next";
import Hero from "../../src/components/Hero";
import Youtubevideo from "../../src/components/Youtubevideo";
import Notes from "../../src/components/Notes";
import CgpaCalculator from "../../src/components/CgpaCalculator";
import Testimonials from "../../src/components/Testimonials";
import StatsCounter from "../../src/components/StatsCounter";
import Trust from "../../src/components/TrustedBy";
import GoogleReviewSection from "../../src/components/GoogleReviewSection";
import Pageslider from "../../src/components/Pageslider";

import ExamPreparationTips from "../../src/components/ExamPreparationTips";
import FAQSection from "../../src/components/FAQSection";
export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.rtu-solutions.me/",
  },
  openGraph: {
    title: "RTU Solutions | Engineering Notes, PYQ & Study Material",
    description:
      "RTU Notes, PYQ Solutions & Video Lectures for all branches and semesters.",
    url: "https://www.rtu-solutions.me/",
    siteName: "RTU Solutions",
    locale: "en_IN",
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Notes />
      <Trust />
      <Youtubevideo />
      <ExamPreparationTips />
      <Testimonials />
      <GoogleReviewSection />
      <CgpaCalculator />
      <Pageslider /> 
            <FAQSection />
      <StatsCounter />
    </>
  );
}
