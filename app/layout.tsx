import type { Metadata } from "next";
import { Geist, Geist_Mono, Figtree } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import { cn } from "../lib/utils";
import AuthProvider from "../src/components/AuthProvider";
import RouteLoadingProvider from "../src/components/Routeloadingprovider";

// ─── Fonts ──────────────────────────────────────────────

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ─── Website SEO Metadata ───────────────────────────────

export const metadata: Metadata = {
  metadataBase: new URL("https://www.rtu-solutions.me"),

  title: {
    default: "RTU Solutions | Engineering Notes, PYQ & Study Material",
    template: "%s | RTU Solutions",
  },

  description:
    "RTU Notes, PYQ Solutions & Video Lectures for all branches and semesters. Free and premium study material for Rajasthan Technical University students.",

  keywords: [
    "RTU notes",
    "RTU PYQ",
    "RTU solutions",
    "Rajasthan Technical University",
    "RTU study material",
    "RTU important questions",
    "RTU previous year papers",
    "RTU engineering notes",
  ],

  // Canonical URLs should be defined on individual pages.

  openGraph: {
    title: "RTU Solutions | Engineering Notes, PYQ & Study Material",
    description:
      "RTU Notes, PYQ Solutions & Video Lectures for all branches and semesters. Free and premium study material for RTU students.",
    siteName: "RTU Solutions",
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "RTU Solutions | Engineering Notes, PYQ & Study Material",
    description:
      "RTU Notes, PYQ Solutions & Video Lectures for all branches and semesters. Free and premium study material for RTU students.",
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
  },

  // Google Search Console Verification
  verification: {
    google: "OpInaWck_WbQs1THL2bXjm6RsNLvbVPaGhYqmJd14p4",
  },

  // Google AdSense Account Verification
  other: {
    "google-adsense-account": "ca-pub-4312176557759808",
  },
};

// ─── Organization Structured Data ──────────────────────

const schemaData = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",

  name: "RTU Solutions",

  url: "https://www.rtu-solutions.me",

  description:
    "RTU Notes, PYQ Solutions & Video Lectures for all engineering branches and semesters.",

  sameAs: [
    "https://instagram.com/rtu_solutions",
    "https://youtube.com/channel/UCxZxyvd-Gy9NRvsTRuncSvA",
  ],
};

// ─── Root Layout ───────────────────────────────────────

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        figtree.variable
      )}
    >
      <body className="bg-white text-black flex flex-col min-h-screen">

        {/* Existing Application Providers */}
        <AuthProvider>
          <RouteLoadingProvider>
            {children}
          </RouteLoadingProvider>
        </AuthProvider>

        {/* Organization Structured Data */}
        <script
          id="schema-org"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schemaData).replace(/</g, "\\u003c"),
          }}
        />

        {/* Google AdSense */}
        <Script
          id="adsense"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4312176557759808"
          strategy="beforeInteractive"
          crossOrigin="anonymous"
        />

      </body>
    </html>
  );
}